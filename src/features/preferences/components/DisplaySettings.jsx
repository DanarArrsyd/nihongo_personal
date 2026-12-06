import ChoiceChips from '../../../components/ui/ChoiceChips'
import { TEXT_SIZE_OPTIONS } from '../services/preferences'
import usePreferences from '../usePreferences'

const ON_OFF_OPTIONS = [
  { value: 'on', label: 'Nyala' },
  { value: 'off', label: 'Mati' },
]

/** Text size and, optionally, furigana and answer sounds; every choice saves immediately. */
export default function DisplaySettings({ showFurigana = true, showSound = true }) {
  const { furigana, setFurigana, setSound, setTextSize, sound, textSize } = usePreferences()

  return (
    <div className="space-y-4">
      <ChoiceChips label="Ukuran teks" name="text-size" onChange={setTextSize} options={TEXT_SIZE_OPTIONS} value={textSize} />
      {showFurigana ? (
        <ChoiceChips
          label="Furigana di contoh kalimat"
          name="furigana"
          onChange={(value) => setFurigana(value === 'on')}
          options={ON_OFF_OPTIONS}
          value={furigana ? 'on' : 'off'}
        />
      ) : null}
      {showSound ? (
        <ChoiceChips
          label="Bunyi saat menjawab"
          name="answer-sound"
          onChange={(value) => setSound(value === 'on')}
          options={ON_OFF_OPTIONS}
          value={sound ? 'on' : 'off'}
        />
      ) : null}
    </div>
  )
}
