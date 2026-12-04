import useItemProgress from '../../../hooks/useItemProgress'
import LearningStatusControl from './LearningStatusControl'

/** Status picker for one learning item, saved to local progress. */
export default function ItemStatusCard({ itemId, itemType }) {
  const { setStatus, status } = useItemProgress(itemType, itemId)

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <LearningStatusControl value={status} onChange={setStatus} />
      <p className="mt-2 text-xs leading-5 text-ink-muted">Tersimpan otomatis. Misi harian memilih materi yang masih "Baru".</p>
    </div>
  )
}
