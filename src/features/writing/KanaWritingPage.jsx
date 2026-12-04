import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Info } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'

import FocusSessionLayout from '../../components/session/FocusSessionLayout.jsx'
import Button from '../../components/ui/Button.jsx'
import DetailNotFound from '../learn/components/DetailNotFound.jsx'
import { createStudySession } from '../../services/studySession.js'
import ModeSwitcher from '../kana/components/ModeSwitcher.jsx'
import WritingCanvas from './components/WritingCanvas.jsx'
import { recordWritingCompletion } from './services/writingPersistence.js'
import {
  getWritingKana,
  getWritingKanaById,
  isSupportedWritingScript,
} from './services/writingData.js'

const scriptNames = { hiragana: 'Hiragana', katakana: 'Katakana' }

export default function KanaWritingPage({ persistCompletion = recordWritingCompletion }) {
  const { kanaId = 'a', script } = useParams()
  const navigate = useNavigate()
  const items = getWritingKana(script)
  const item = getWritingKanaById(script, kanaId)
  const itemIndex = items.findIndex((candidate) => candidate.id === item?.id)
  const previousItem = itemIndex > 0 ? items[itemIndex - 1] : null
  const nextItem = itemIndex >= 0 && itemIndex < items.length - 1 ? items[itemIndex + 1] : null
  const session = useMemo(() => item ? createStudySession({
    kind: 'quiz',
    module: `kana:${script}:writing`,
  }) : null, [item, script])
  const itemKey = `${script}:${item?.id}`
  const [saveState, setSaveState] = useState({ key: itemKey, status: 'idle' })
  const currentSaveState = saveState.key === itemKey ? saveState.status : 'idle'

  if (!isSupportedWritingScript(script) || !item) {
    return (
      <DetailNotFound
        backLabel="Kembali ke Latihan"
        backTo="/practice"
        description="Karakter ini belum tersedia untuk latihan menulis."
        title="Latihan menulis tidak ditemukan"
      />
    )
  }

  async function completeCharacter({ attempts }) {
    setSaveState({ key: itemKey, status: 'saving' })
    try {
      await persistCompletion({ attempts, itemId: item.id, session })
      setSaveState({ key: itemKey, status: 'saved' })
    } catch {
      setSaveState({ key: itemKey, status: 'error' })
    }
  }

  function openItem(id) {
    navigate(`/practice/writing/kana/${script}/${id}`)
  }

  return (
    <FocusSessionLayout
      eyebrow="書き方 · Menulis kana"
      exitLabel="Keluar dari latihan menulis"
      exitTo="/practice"
      headerAction={<ModeSwitcher script={script} />}
      progress={{ current: itemIndex + 1, total: items.length, label: 'Posisi karakter' }}
      title={`Tulis ${scriptNames[script]}`}
      footer={(
        <div className="grid grid-cols-2 gap-2">
          <Button block size="lg" disabled={!previousItem} variant="secondary" onClick={() => openItem(previousItem.id)}>
            <ArrowLeft size={17} aria-hidden="true" /> Sebelumnya
          </Button>
          <Button block size="lg" disabled={!nextItem} variant={currentSaveState === 'saved' ? 'primary' : 'secondary'} onClick={() => openItem(nextItem.id)}>
            Berikutnya <ArrowRight size={17} aria-hidden="true" />
          </Button>
        </div>
      )}
    >
      <section aria-labelledby="writing-board-heading" className="min-w-0">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 id="writing-board-heading" className="flex items-baseline gap-2 text-2xl font-semibold text-ink">
            <span lang="ja" className="font-japanese text-4xl text-accent">{item.character}</span>
            <span>{item.romaji}</span>
          </h2>
          <label className="min-w-0">
            <span className="sr-only">Pilih karakter untuk ditulis</span>
            <select
              className="min-h-11 max-w-40 rounded-xl border border-border bg-surface px-3 text-base font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              value={item.id}
              onChange={(event) => openItem(event.target.value)}
            >
              {items.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.character} · {candidate.romaji}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="mb-3 text-xs text-ink-muted">{item.strokes.length} goresan · mulai dari angka yang aktif, tarik tanpa mengangkat jari.</p>

        <WritingCanvas
          key={`${script}:${item.id}`}
          character={item.character}
          numbers={item.numbers}
          referencePoints={item.referencePoints}
          strokes={item.strokes}
          onComplete={completeCharacter}
        />

        {currentSaveState === 'saving' ? <p role="status" className="mt-4 text-sm text-ink-muted">Menyimpan latihan…</p> : null}
        {currentSaveState === 'saved' ? (
          <p role="status" className="mt-4 flex items-center gap-2 rounded-2xl border border-matcha/25 bg-matcha-soft p-4 text-sm font-semibold text-[#516549]">
            <CheckCircle2 size={18} aria-hidden="true" /> Progres menulis tersimpan.
            {nextItem ? <span className="font-normal">Lanjut ke {nextItem.character}.</span> : null}
          </p>
        ) : null}
        {currentSaveState === 'error' ? (
          <p role="alert" className="mt-4 rounded-xl border border-accent/25 bg-accent-soft px-4 py-3 text-sm text-[#8F3531]">
            Karakter selesai, tetapi progres belum tersimpan. Coba ulangi sebelum meninggalkan halaman.
          </p>
        ) : null}

        <details className="mt-5 rounded-2xl border border-border bg-surface">
          <summary className="flex min-h-12 cursor-pointer items-center gap-2 px-4 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            <Info aria-hidden="true" size={17} className="text-blue-muted" /> Cara latihan
          </summary>
          <div className="space-y-2 border-t border-border px-4 py-3 text-sm leading-6 text-ink-muted">
            <p>1. Sentuh titik angka goresan yang aktif. 2. Tarik satu goresan sesuai arahnya. 3. Perbaiki bila ada umpan balik.</p>
            <p>Penilaian dibuat toleran untuk belajar, bukan untuk kaligrafi. Fokus utamanya urutan dan arah goresan.</p>
            <p className="text-xs">
              Data goresan: <a className="font-semibold underline decoration-border underline-offset-4 hover:text-ink" href="https://kanjivg.tagaini.net/" target="_blank" rel="noreferrer">KanjiVG</a>, CC BY-SA 3.0.
            </p>
          </div>
        </details>
      </section>
    </FocusSessionLayout>
  )
}
