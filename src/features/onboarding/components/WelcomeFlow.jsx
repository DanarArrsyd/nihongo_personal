import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../components/ui/Button'
import Sheet from '../../../components/ui/Sheet'
import DisplaySettings from '../../preferences/components/DisplaySettings'
import { DEFAULT_DAILY_GOAL_MINUTES, GOAL_OPTIONS, LEVEL_OPTIONS } from '../services/onboarding'

const STEP_COUNT = 4

function OptionCards({ label, onChange, options, value }) {
  return (
    <fieldset>
      <legend className="sr-only">{label}</legend>
      <div className="grid gap-2">
        {options.map((option) => {
          const checked = option.value === value
          return (
            <label
              key={option.value}
              className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-[background-color,border-color] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                checked ? 'border-accent bg-accent-soft' : 'border-border bg-surface hover:border-ink/40'
              }`}
            >
              <input type="radio" name={label} checked={checked} onChange={() => onChange(option.value)} className="sr-only" />
              <span className={`grid size-6 shrink-0 place-items-center rounded-full border ${checked ? 'border-accent bg-accent text-white' : 'border-border'}`}>
                {checked ? <Check aria-hidden="true" size={14} /> : null}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-ink">{option.label}</span>
                <span className="block text-sm text-ink-muted">{option.description}</span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function StepDots({ step }) {
  return (
    <p className="flex items-center gap-1.5" aria-label={`Langkah ${step + 1} dari ${STEP_COUNT}`}>
      {Array.from({ length: STEP_COUNT }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${index === step ? 'w-6 bg-accent' : 'w-1.5 bg-border'}`}
        />
      ))}
    </p>
  )
}

/** First-visit welcome: what Shiori is, level, daily goal, then tour or straight to study. */
export default function WelcomeFlow({ onFinish, onSkip }) {
  const [step, setStep] = useState(0)
  const [level, setLevel] = useState('beginner')
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(DEFAULT_DAILY_GOAL_MINUTES)

  const titles = ['Selamat datang di Shiori', 'Sampai mana kamu sekarang?', 'Berapa lama tiap hari?', 'Siap mulai']
  const descriptions = [
    'Penanda belajar bahasa Jepangmu.',
    'Shiori menyiapkan titik mulai yang pas.',
    'Target bisa diubah nanti. Yang penting rutin.',
    'Mau lihat tur singkat tata letak dulu?',
  ]

  const finish = (takeTour) => onFinish({ dailyGoalMinutes, level, takeTour })

  return (
    <Sheet
      open
      showDragHint={false}
      onClose={onSkip}
      closeLabel="Lewati panduan"
      title={titles[step]}
      description={descriptions[step]}
      footer={(
        <div className="space-y-3">
          <StepDots step={step} />
          {step < STEP_COUNT - 1 ? (
            <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
              {step > 0 ? (
                <Button variant="secondary" aria-label="Kembali" onClick={() => setStep(step - 1)}>
                  <ArrowLeft aria-hidden="true" size={17} />
                </Button>
              ) : (
                <Button variant="ghost" onClick={onSkip}>Lewati</Button>
              )}
              <Button size="lg" onClick={() => setStep(step + 1)}>
                {step === 0 ? 'Mulai' : 'Lanjut'} <ArrowRight aria-hidden="true" size={17} />
              </Button>
            </div>
          ) : (
            <div className="grid gap-2">
              <Button block size="lg" onClick={() => finish(true)}>Lihat tur singkat</Button>
              <Button block variant="secondary" onClick={() => finish(false)}>Langsung belajar</Button>
            </div>
          )}
        </div>
      )}
    >
      {step === 0 ? (
        <div className="py-2 text-center">
          <span aria-hidden="true" className="mx-auto grid size-20 place-items-center rounded-3xl bg-accent font-japanese text-4xl font-bold text-white shadow-[0_10px_28px_rgba(201,74,69,0.28)]">栞</span>
          <p className="mx-auto mt-5 max-w-sm text-base leading-7 text-ink">
            Shiori menandai sampai mana kamu belajar dan selalu menunjukkan langkah berikutnya: kana, kosakata, kanji, tata bahasa, lalu review terjadwal.
          </p>
          <p className="mt-3 text-sm text-ink-muted">Semua progres tersimpan di perangkat ini.</p>
        </div>
      ) : null}
      {step === 1 ? <OptionCards label="Level awal" onChange={setLevel} options={LEVEL_OPTIONS} value={level} /> : null}
      {step === 2 ? <OptionCards label="Target harian" onChange={setDailyGoalMinutes} options={GOAL_OPTIONS} value={dailyGoalMinutes} /> : null}
      {step === 3 ? (
        <ul className="space-y-2 text-sm text-ink">
          <li className="flex gap-2"><Check aria-hidden="true" size={17} className="mt-0.5 shrink-0 text-matcha" /> Titik mulai: {LEVEL_OPTIONS.find((option) => option.value === level)?.label}</li>
          <li className="flex gap-2"><Check aria-hidden="true" size={17} className="mt-0.5 shrink-0 text-matcha" /> Target harian: {dailyGoalMinutes} menit</li>
          <li className="flex gap-2"><Check aria-hidden="true" size={17} className="mt-0.5 shrink-0 text-matcha" /> Tur menunjukkan letak lima menu utama, kurang dari satu menit.</li>
        </ul>
      ) : null}
      {step === 3 ? <div className="mt-5 border-t border-border pt-4"><DisplaySettings showFurigana={false} showSound={false} /></div> : null}
    </Sheet>
  )
}
