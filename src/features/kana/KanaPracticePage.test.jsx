import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../../App'

const {
  createKanaQuizMock,
  createStudySessionMock,
  onCompleteMock,
  onResponseMock,
  useQuizPersistenceMock,
} = vi.hoisted(() => ({
  createKanaQuizMock: vi.fn(),
  createStudySessionMock: vi.fn(),
  onCompleteMock: vi.fn(),
  onResponseMock: vi.fn(),
  useQuizPersistenceMock: vi.fn(),
}))

vi.mock('../quiz/adapters/kanaQuizAdapter.js', () => ({ createKanaQuiz: createKanaQuizMock }))
vi.mock('../../services/studySession.js', () => ({ createStudySession: createStudySessionMock }))
vi.mock('../persistence/useQuizPersistence.js', () => ({ default: useQuizPersistenceMock }))

function createQuestion({ id, mode, prompt, answer, distractor }) {
  const reverse = mode === 'reverse'
  const typing = mode === 'typing'
  const question = {
    id,
    type: typing ? 'typing' : reverse ? 'reverse_multiple_choice' : 'multiple_choice',
    source: { module: 'kana', itemId: `hiragana:${id}` },
    instruction: typing
      ? 'Ketik romaji yang tepat.'
      : reverse ? 'Pilih kana yang tepat.' : 'Pilih romaji yang tepat.',
    content: { kind: 'text', text: prompt, ...(reverse ? {} : { lang: 'ja' }) },
    answer: { value: answer, acceptedValues: [answer] },
  }

  if (!typing) {
    question.options = [answer, distractor].map((value) => ({
      value,
      label: value,
      ...(reverse ? { lang: 'ja' } : {}),
    }))
  }

  return question
}

function questionsForMode(mode) {
  const fixtures = mode === 'reverse'
    ? [
        { prompt: 'a', answer: 'あ', distractor: 'い' },
        { prompt: 'i', answer: 'い', distractor: 'う' },
      ]
    : [
        { prompt: 'あ', answer: 'a', distractor: 'i' },
        { prompt: 'い', answer: 'i', distractor: 'u' },
      ]

  return fixtures.map((fixture, index) => createQuestion({
    ...fixture,
    id: `kana-${mode}-${index + 1}`,
    mode,
  }))
}

function renderRoute(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

function answerTyping(value) {
  fireEvent.change(screen.getByRole('textbox', { name: 'Jawaban' }), {
    target: { value },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Kirim jawaban' }))
}

describe('Kana practice', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    createKanaQuizMock.mockImplementation(({ mode }) => questionsForMode(mode))
    let sessionCount = 0
    createStudySessionMock.mockImplementation(({ kind, module }) => ({
      sessionId: `kana-session-${++sessionCount}`,
      kind,
      module,
      startedAt: '2026-09-15T01:00:00.000Z',
    }))
    useQuizPersistenceMock.mockReturnValue({
      onComplete: onCompleteMock,
      onResponse: onResponseMock,
    })
  })

  it('keeps Hiragana and Katakana practice entries on the overview', () => {
    renderRoute('/practice')

    expect(screen.getByRole('link', { name: 'Hiragana Pengenalan' })).toHaveAttribute(
      'href',
      '/practice/kana/hiragana/recognition',
    )
    expect(screen.getByRole('link', { name: 'Katakana Pengenalan' })).toHaveAttribute(
      'href',
      '/practice/kana/katakana/recognition',
    )
  })

  it('runs recognition through the shared session with locked feedback and navigation', () => {
    renderRoute('/practice/kana/hiragana/recognition')

    expect(screen.getByRole('heading', { name: 'Hiragana · Pengenalan', level: 1 })).toBeVisible()
    expect(document.querySelector('.app-shell')).toHaveAttribute('data-focus', 'true')
    expect(screen.getByText('あ')).toHaveAttribute('lang', 'ja')
    fireEvent.click(screen.getByRole('button', { name: 'a' }))

    expect(screen.getByRole('status')).toHaveTextContent('Benar')
    expect(screen.getByRole('button', { name: 'a, jawaban benar' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Soal berikutnya' }))
    expect(screen.getByText('い')).toBeVisible()
  })

  it('runs reverse through the shared session with locked feedback and navigation', () => {
    renderRoute('/practice/kana/hiragana/reverse')

    expect(screen.getByText('a')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'あ' }))

    expect(screen.getByRole('status')).toHaveTextContent('Benar')
    expect(screen.getByRole('button', { name: 'あ, jawaban benar' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Soal berikutnya' }))
    expect(screen.getByText('i')).toBeVisible()
  })

  it('runs typing through the shared session with locked feedback and navigation', () => {
    renderRoute('/practice/kana/hiragana/typing')

    expect(screen.getByText('あ')).toHaveAttribute('lang', 'ja')
    answerTyping('a')

    expect(screen.getByRole('status')).toHaveTextContent('Benar')
    expect(screen.getByRole('textbox', { name: 'Jawaban' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Soal berikutnya' }))
    expect(screen.getByText('い')).toBeVisible()
  })

  it('completes a deterministic Kana session and restarts with replacement questions', () => {
    renderRoute('/practice/kana/hiragana/typing')

    expect(createStudySessionMock).toHaveBeenCalledWith({
      kind: 'quiz',
      module: 'kana:hiragana:typing',
    })
    expect(useQuizPersistenceMock).toHaveBeenCalledWith({
      sessionId: 'kana-session-1',
      kind: 'quiz',
      module: 'kana:hiragana:typing',
      startedAt: '2026-09-15T01:00:00.000Z',
    })

    answerTyping('a')
    fireEvent.click(screen.getByRole('button', { name: 'Soal berikutnya' }))
    answerTyping('i')

    expect(screen.getByRole('heading', { name: 'Hasil quiz' })).toBeVisible()
    expect(screen.getByText('2 dari 2')).toBeVisible()
    expect(onResponseMock).toHaveBeenCalledTimes(2)
    expect(onCompleteMock).toHaveBeenCalledOnce()
    expect(onCompleteMock).toHaveBeenCalledWith({
      itemCount: 2,
      correctCount: 2,
      score: 100,
    })

    fireEvent.click(screen.getByRole('button', { name: 'Mulai lagi' }))

    expect(screen.getByRole('heading', { name: 'Soal 1 dari 2' })).toBeVisible()
    expect(createKanaQuizMock).toHaveBeenCalledTimes(2)
    expect(createStudySessionMock).toHaveBeenCalledTimes(2)
    expect(useQuizPersistenceMock).toHaveBeenLastCalledWith({
      sessionId: 'kana-session-2',
      kind: 'quiz',
      module: 'kana:hiragana:typing',
      startedAt: '2026-09-15T01:00:00.000Z',
    })
  })

  it('shows safe recovery for an invalid practice path', () => {
    renderRoute('/practice/kana/hiragana/matching')

    expect(screen.getByRole('heading', { name: 'Latihan tidak ditemukan' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Kembali ke Latihan' })).toHaveAttribute('href', '/practice')
    expect(createKanaQuizMock).not.toHaveBeenCalled()
  })
})
