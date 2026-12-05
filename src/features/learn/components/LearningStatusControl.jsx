import ChoiceChips from '../../../components/ui/ChoiceChips'
import HelpTip from '../../../components/ui/HelpTip'
import { LEARNING_STATUS_OPTIONS } from '../../../config/learningStatus'

export default function LearningStatusControl({ onChange, value }) {
  return (
    <ChoiceChips
      help={<HelpTip term="learningStatus" />}
      label="Status belajar"
      name="learning-status"
      onChange={onChange}
      options={LEARNING_STATUS_OPTIONS}
      value={value}
    />
  )
}
