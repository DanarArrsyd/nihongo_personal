import ChoiceChips from '../../../components/ui/ChoiceChips'
import { LEARNING_STATUS_OPTIONS } from '../../../config/learningStatus'

export default function VocabularyFilters({ filters, onChange, types }) {
  return (
    <div className="space-y-6">
      <ChoiceChips
        label="Jenis kata"
        name="vocabulary-type"
        onChange={(value) => onChange('type', value)}
        options={[{ value: 'all', label: 'Semua jenis' }, ...types.map((type) => ({ value: type, label: type }))]}
        value={filters.type}
      />
      <ChoiceChips
        label="Status belajar"
        name="vocabulary-status"
        onChange={(value) => onChange('status', value)}
        options={[{ value: 'all', label: 'Semua status' }, ...LEARNING_STATUS_OPTIONS]}
        value={filters.status}
      />
    </div>
  )
}
