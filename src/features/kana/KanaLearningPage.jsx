import { Dumbbell } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import ItemPager from '../../components/navigation/ItemPager'
import useSwipeNavigation from '../../components/navigation/useSwipeNavigation'
import ProgressBar from '../../components/ui/ProgressBar'
import { getAdjacentItems } from '../../utils/listNavigation'
import DetailNotFound from '../learn/components/DetailNotFound'
import ModulePageHeader from '../learn/components/ModulePageHeader'
import GroupNavigation from './components/GroupNavigation'
import KanaDetail from './components/KanaDetail'
import KanaGrid from './components/KanaGrid'
import ScriptSwitcher from './components/ScriptSwitcher'
import { getAllKana, getKanaGroups, isSupportedScript } from './services/kanaData'

const scripts = {
  hiragana: { name: 'Hiragana', japanese: 'ひらがな' },
  katakana: { name: 'Katakana', japanese: 'カタカナ' },
}

export function KanaEntryRedirect() {
  const { script } = useParams()
  return <Navigate replace to={`/learn/kana/${script}/vowels`} />
}

function toPagerItem(script, group) {
  return group ? { to: `/learn/kana/${script}/${group.id}`, label: group.name } : null
}

export default function KanaLearningPage() {
  const { groupId, script } = useParams()
  const groups = isSupportedScript(script) ? getKanaGroups(script) : []
  const { index, next, previous } = getAdjacentItems(groups, groupId)
  const group = groups[index]
  const [selection, setSelection] = useState({ groupId: null, itemId: null })
  const [learnedIds, setLearnedIds] = useState(() => new Set())
  const swipeHandlers = useSwipeNavigation({
    nextTo: toPagerItem(script, next)?.to,
    previousTo: toPagerItem(script, previous)?.to,
  })

  if (!group) {
    return (
      <DetailNotFound
        backLabel="Kembali ke Belajar"
        backTo="/learn"
        description="Jenis huruf atau grup bunyi ini tidak tersedia."
        title="Materi kana tidak ditemukan"
      />
    )
  }

  const allKana = getAllKana(script)
  const selectedId = selection.groupId === group.id ? selection.itemId : null
  const selectedItem = group.items.find((item) => item.id === selectedId) ?? group.items[0]
  const learnedCount = learnedIds.size
  const progress = Math.round((learnedCount / allKana.length) * 100)
  const scriptInfo = scripts[script]

  function toggleLearned(id) {
    setLearnedIds((current) => {
      const nextIds = new Set(current)
      if (nextIds.has(id)) nextIds.delete(id)
      else nextIds.add(id)
      return nextIds
    })
  }

  return (
    <div className="page-frame pt-4 sm:pt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <ModulePageHeader
          japanese={scriptInfo.japanese}
          title={scriptInfo.name}
          description="Pelajari bunyi tiap huruf, dengarkan pelafalannya, lalu tandai yang sudah kamu kenal."
        />
        <ScriptSwitcher groupId={group.id} />
      </div>

      <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-[13rem_minmax(0,1fr)]">
        <aside className="min-w-0">
          <p className="mb-2 hidden text-xs font-bold tracking-[0.14em] text-ink-muted uppercase xl:block">Grup bunyi</p>
          <GroupNavigation groups={groups} script={script} />
        </aside>

        <div className="grid min-w-0 gap-5 2xl:grid-cols-[minmax(0,1fr)_19rem]">
          <section className="min-w-0">
            <div {...swipeHandlers} className="touch-pan-y">
              <div className="mb-3 flex items-end justify-between gap-4">
                <div>
                  <p lang="ja" className="font-japanese text-sm text-accent">{group.japaneseLabel}</p>
                  <h2 className="mt-0.5 text-xl font-semibold tracking-[-0.02em]">{group.name}</h2>
                </div>
                <p className="text-sm font-medium tabular-nums text-ink-muted">{learnedCount} dari {allKana.length} dipelajari</p>
              </div>
              <KanaGrid
                items={group.items}
                learnedIds={learnedIds}
                selectedId={selectedItem.id}
                onSelect={(itemId) => setSelection({ groupId: group.id, itemId })}
              />
            </div>

            <ItemPager
              label="Navigasi grup bunyi"
              next={toPagerItem(script, next)}
              position={index + 1}
              previous={toPagerItem(script, previous)}
              total={groups.length}
            />

            <div className="mt-5 rounded-2xl border border-border bg-surface p-4">
              <ProgressBar label={`Kemajuan ${scriptInfo.name} sesi ini`} value={progress} />
              <p className="mt-2 text-xs leading-5 text-ink-muted">Tanda dipelajari hanya berlaku selama halaman ini terbuka.</p>
              <Link
                to={`/practice/kana/${script}/recognition`}
                viewTransition
                className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Dumbbell size={16} aria-hidden="true" /> Latihan {scriptInfo.name}
              </Link>
            </div>
          </section>

          <aside className="min-w-0">
            <KanaDetail
              key={selectedItem.id}
              item={selectedItem}
              script={script}
              isLearned={learnedIds.has(selectedItem.id)}
              onToggleLearned={toggleLearned}
            />
          </aside>
        </div>
      </div>
    </div>
  )
}
