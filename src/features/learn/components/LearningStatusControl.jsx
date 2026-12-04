import ChoiceChips from '../../../components/ui/ChoiceChips'
import { LEARNING_STATUS_OPTIONS } from '../../../config/learningStatus'

export default function LearningStatusControl({ onChange, value }) {
  return (
    <ChoiceChips
      label="Status belajar"
      name="learning-status"
      onChange={onChange}
      options={LEARNING_STATUS_OPTIONS}
      value={value}
    />
  )
}
