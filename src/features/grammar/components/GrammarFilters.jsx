import ChoiceChips from '../../../components/ui/ChoiceChips'

export default function GrammarFilters({ levels, selectedLevel, onLevelChange }) {
  return (
    <ChoiceChips
      label="Level JLPT"
      name="grammar-level"
      onChange={onLevelChange}
      options={[{ value: 'all', label: 'Semua' }, ...levels.map((level) => ({ value: level, label: level }))]}
      value={selectedLevel}
    />
  )
}
