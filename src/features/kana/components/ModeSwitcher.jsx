import { SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import Sheet from '../../../components/ui/Sheet'
import PracticeModePicker from './PracticeModePicker'

/** Header icon button that opens the kana practice mode picker in a sheet. */
export default function ModeSwitcher({ script }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        aria-label="Ganti mode latihan"
        onClick={() => setOpen(true)}
        className="grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-paper-deep active:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <SlidersHorizontal aria-hidden="true" size={19} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Ganti mode latihan" description="Sesi baru dimulai dengan mode yang kamu pilih.">
        <PracticeModePicker script={script} />
      </Sheet>
    </>
  )
}
