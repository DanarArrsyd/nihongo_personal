import ChoiceChips from '../../../components/ui/ChoiceChips'
import { TEXT_SIZE_OPTIONS } from '../services/preferences'
import usePreferences from '../usePreferences'

const FURIGANA_OPTIONS = [
  { value: 'on', label: 'Nyala' },
  { value: 'off', label: 'Mati' },
]

/** Text size and, optionally, furigana; both save immediately. */
export default function DisplaySettings({ showFurigana = true }) {
  const { furigana, setFurigana, setTextSize, textSize } = usePreferences()

  return (
    <div className="space-y-4">
      <ChoiceChips label="Ukuran teks" name="text-size" onChange={setTextSize} options={TEXT_SIZE_OPTIONS} value={textSize} />
      {showFurigana ? (
        <ChoiceChips
          label="Furigana di contoh kalimat"
          name="furigana"
          onChange={(value) => setFurigana(value === 'on')}
          options={FURIGANA_OPTIONS}
          value={furigana ? 'on' : 'off'}
        />
      ) : null}
    </div>
  )
}
