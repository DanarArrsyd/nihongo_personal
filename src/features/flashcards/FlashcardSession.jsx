import { useCallback, useEffect, useReducer, useRef } from 'react'

import { Check, CircleHelp, Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import FocusSessionLayout from '../../components/session/FocusSessionLayout.jsx'
import Button from '../../components/ui/Button.jsx'
import FlashcardResults from './components/FlashcardResults.jsx'
import FlashcardUnavailable from './components/FlashcardUnavailable.jsx'
import RatingControls from './components/RatingControls.jsx'
import SwipeableStudyCard from './components/SwipeableStudyCard.jsx'
import FlashcardCoach from '../hints/components/FlashcardCoach.jsx'
import { HINT_IDS } from '../hints/services/hints.js'
import useHint from '../hints/useHint.js'
import { createFlashcardResponse } from './services/flashcardResponse.js'
import {
  createFlashcardState,
  flashcardSessionReducer,
  getCurrentCard,
  getFlashcardProgress,
  getRatingCounts,
} from './services/flashcardSession.js'

const ratingShortcuts = {
  1: 'again',
  2: 'hard',
  3: 'good',
  4: 'easy',
}

const flashcardModules = new Set(['vocabulary', 'kanji', 'grammar'])
const reviewModules = new Set([...flashcardModules, 'kana'])

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function hasValidText(value) {
  return hasText(value?.text)
    && (value.lang === undefined || hasText(value.lang))
}

function isValidExample(example) {
  return example === undefined || (
    hasText(example?.japanese)
    && hasText(example.reading)
    && hasText(example.meaning)
  )
}

function isValidCard(card, supportedModules) {
  return hasText(card?.id)
    && supportedModules.has(card.source?.module)
    && hasText(card.source?.itemId)
    && hasText(card.front?.eyebrow)
    && hasValidText(card.front?.primary)
    && hasText(card.front?.hint)
    && hasValidText(card.back?.title)
    && (card.back?.meaning === undefined || hasText(card.back.meaning))
    && Array.isArray(card.back?.details)
    && card.back.details.every((detail) => hasText(detail?.label) && hasValidText(detail.value))
    && isValidExample(card.back.example)
}

function isValidCardSet(cards, supportedModules) {
  if (!Array.isArray(cards)
    || cards.length === 0
    || !cards.every((card) => isValidCard(card, supportedModules))) return false

  return new Set(cards.map(({ id }) => id)).size === cards.length
}

function createValidatedState({ cards, supportedModules }) {
  return createFlashcardState(isValidCardSet(cards, supportedModules) ? cards : [])
}

function isShortcutBlockedTarget(target) {
  return Boolean(target?.closest?.(
    'button, a[href], input, textarea, select, summary, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"]',
  ))
}

const finishLinkClassName =
  'inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-surface px-5 py-3 text-base font-semibold text-ink transition-[background-color,transform] duration-150 active:scale-[0.97] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export default function FlashcardSession({
  allowKana = false,
  autoFocus = false,
  cards,
  eyebrow,
  exitTo = '/practice/flashcards',
  onComplete,
  onResponse,
  onRestart,
  now,
  resultAction,
  title = 'Flashcards',
}) {
  const supportedModules = allowKana ? reviewModules : flashcardModules
  const [state, dispatch] = useReducer(
    flashcardSessionReducer,
    { cards, supportedModules },
    createValidatedState,
  )
  const answerHeadingRef = useRef(null)
  const cardHeadingRef = useRef(null)
  const coach = useHint(HINT_IDS.flashcardSwipe)
  const coachOpenRef = useRef(false)
  useEffect(() => { coachOpenRef.current = coach.show }, [coach.show])
  const focusIntentRef = useRef(autoFocus ? 'card' : null)
  const nowRef = useRef(now)
  const onRestartRef = useRef(onRestart)
  const completionReportedRef = useRef(false)
  const ratingLockedRef = useRef(false)
  const reportedResponsesRef = useRef(new Set())
  const resultsHeadingRef = useRef(null)
  const stateRef = useRef(state)

  useEffect(() => {
    stateRef.current = state
    nowRef.current = now
    onRestartRef.current = onRestart
  }, [now, onRestart, state])

  useEffect(() => {
    if (focusIntentRef.current === 'answer' && state.revealed) {
      focusIntentRef.current = null
      answerHeadingRef.current?.focus()
    }

    if (focusIntentRef.current === 'card' && state.status === 'active' && !state.revealed) {
      focusIntentRef.current = null
      cardHeadingRef.current?.focus()
    }

    if (focusIntentRef.current === 'results' && state.status === 'completed') {
      focusIntentRef.current = null
      resultsHeadingRef.current?.focus()
    }
  }, [state.currentIndex, state.revealed, state.status])

  useEffect(() => {
    if (typeof onResponse !== 'function') return

    state.responses.forEach((response) => {
      if (reportedResponsesRef.current.has(response.cardId)) return

      reportedResponsesRef.current.add(response.cardId)
      onResponse(response)
    })
  }, [onResponse, state.responses])

  useEffect(() => {
    if (
      state.status !== 'completed'
      || completionReportedRef.current
      || typeof onComplete !== 'function'
    ) return

    completionReportedRef.current = true
    onComplete({
      itemCount: state.cards.length,
      ratingCounts: getRatingCounts(state),
    })
  }, [onComplete, state])

  const revealCurrentCard = useCallback(() => {
    const currentState = stateRef.current
    if (currentState.status !== 'active' || currentState.revealed || !getCurrentCard(currentState)) {
      return false
    }

    ratingLockedRef.current = false
    focusIntentRef.current = 'answer'
    dispatch({ type: 'REVEAL' })
    return true
  }, [])

  const rateCurrentCard = useCallback((rating) => {
    const currentState = stateRef.current
    const card = getCurrentCard(currentState)
    if (!currentState.revealed || !card || ratingLockedRef.current) return false

    ratingLockedRef.current = true
    focusIntentRef.current = currentState.currentIndex === currentState.cards.length - 1
      ? 'results'
      : 'card'
    dispatch({
      type: 'RATE',
      response: createFlashcardResponse({ card, rating, now: nowRef.current }),
    })
    return true
  }, [])

  const restart = useCallback(() => {
    if (typeof onRestartRef.current !== 'function') return

    const replacementCards = onRestartRef.current()
    if (!isValidCardSet(replacementCards, supportedModules)) return

    completionReportedRef.current = false
    ratingLockedRef.current = false
    reportedResponsesRef.current.clear()
    focusIntentRef.current = 'card'
    dispatch({ type: 'RESTART', cards: replacementCards })
  }, [supportedModules])

  useEffect(() => {
    function handleKeyDown(event) {
      if (coachOpenRef.current || isShortcutBlockedTarget(event.target)) return

      if (event.code === 'Space' || event.key === ' ') {
        if (revealCurrentCard()) event.preventDefault()
        return
      }

      const rating = ratingShortcuts[event.key]
      if (rating) rateCurrentCard(rating)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [rateCurrentCard, revealCurrentCard])

  const layoutProps = { eyebrow, exitTo, title }

  if (!isValidCardSet(state.cards, supportedModules)) {
    return (
      <FocusSessionLayout {...layoutProps}>
        <FlashcardUnavailable
          primaryAction={typeof onRestart === 'function' ? (
            <Button type="button" onClick={restart}>Coba lagi</Button>
          ) : null}
        />
      </FocusSessionLayout>
    )
  }

  if (state.status === 'completed') {
    const restartAction = resultAction ?? (typeof onRestart === 'function' ? (
      <Button block size="lg" variant="secondary" onClick={restart}>
        Mulai lagi
      </Button>
    ) : null)

    return (
      <FocusSessionLayout
        {...layoutProps}
        progress={{ current: state.cards.length, total: state.cards.length, label: 'Kemajuan sesi flashcard' }}
        footer={(
          <div className={`grid gap-2 ${restartAction ? 'grid-cols-2' : ''}`}>
            {restartAction}
            <Link to={exitTo} viewTransition className={finishLinkClassName}>
              <Check aria-hidden="true" size={17} />
              Selesai
            </Link>
          </div>
        )}
      >
        <FlashcardResults
          headingRef={resultsHeadingRef}
          state={state}
          ratingCounts={getRatingCounts(state)}
        />
      </FocusSessionLayout>
    )
  }

  const card = getCurrentCard(state)
  const progress = getFlashcardProgress(state)

  return (
    <FocusSessionLayout
      {...layoutProps}
      headerAction={(
        <button
          type="button"
          onClick={coach.replay}
          aria-label="Cara pakai flashcard"
          className="grid size-11 place-items-center rounded-xl text-ink-muted transition-colors hover:bg-paper-deep hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <CircleHelp aria-hidden="true" size={20} />
        </button>
      )}
      confirmExit={state.responses.length > 0}
      progress={{ current: progress.current, total: progress.total, label: 'Kemajuan sesi flashcard' }}
      footer={state.revealed ? (
        <RatingControls onRate={rateCurrentCard} />
      ) : (
        <div>
          <Button block size="lg" onClick={revealCurrentCard}>
            <Eye aria-hidden="true" size={18} />
            Tampilkan jawaban
          </Button>
          <p className="mt-2 hidden text-center text-xs text-ink-muted sm:block">Tekan Spasi untuk membuka jawaban</p>
        </div>
      )}
    >
      <section aria-label="Sesi flashcard" className="flashcard-session">
        <p className="mb-3 text-xs font-semibold tracking-[0.12em] text-ink-muted uppercase">
          Kartu {progress.current} dari {progress.total}
        </p>
        <SwipeableStudyCard
          key={card.id}
          answerHeadingRef={answerHeadingRef}
          card={card}
          cardHeadingRef={cardHeadingRef}
          onRate={rateCurrentCard}
          onReveal={revealCurrentCard}
          revealed={state.revealed}
        />
      </section>
      {coach.show ? <FlashcardCoach onClose={coach.dismiss} /> : null}
    </FocusSessionLayout>
  )
}
