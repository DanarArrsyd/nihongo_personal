import { RotateCcw } from 'lucide-react'
import PagedList from '../../components/navigation/PagedList'
import { useState } from 'react'
import EmptyState from '../../components/feedback/EmptyState'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import ListToolbar from '../../components/ui/ListToolbar'
import Sheet from '../../components/ui/Sheet'
import useListOrder from '../../hooks/useListOrder'
import { applyListOrder, LIST_ORDERS } from '../../utils/listOrder'
import ListOrderControl from '../learn/components/ListOrderControl'
import ModulePageHeader from '../learn/components/ModulePageHeader'
import VocabularyFilters from './components/VocabularyFilters'
import VocabularyList from './components/VocabularyList'
import { useVocabularySession } from './VocabularySessionContext'
import { filterVocabulary, getVocabulary, getVocabularyTypes } from './services/vocabularyData'

const initialFilters = { query: '', type: 'all', status: 'all' }
const ORDERS = [LIST_ORDERS.curriculum, LIST_ORDERS.random, LIST_ORDERS.unstudied]

export default function VocabularyPage() {
  const [filters, setFilters] = useState(initialFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const { getStatus, isFavorite } = useVocabularySession()
  const vocabulary = getVocabulary()
  const types = getVocabularyTypes(vocabulary)
  const { order, seed, setOrder } = useListOrder('vocabulary', ORDERS)
  const results = applyListOrder(filterVocabulary(vocabulary, filters, getStatus), order, { getStatus, seed })
  const activeFilterCount = Number(filters.type !== 'all') + Number(filters.status !== 'all')

  function changeFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }))
  }

  function resetFilters() {
    setFilters((current) => ({ ...initialFilters, query: current.query }))
  }

  return (
    <div className="page-frame pt-4 sm:pt-8">
      <ModulePageHeader
        japanese="言葉"
        title="Kosakata"
        description="Cari kata, pelajari bacaan dan artinya, lalu tandai statusnya."
      />

      <ListToolbar
        activeFilterCount={activeFilterCount}
        onOpenFilters={() => setFiltersOpen(true)}
        onQueryChange={(value) => changeFilter('query', value)}
        placeholder="食べる, taberu, makan"
        query={filters.query}
        resultLabel={`${results.length} kata`}
        searchLabel="Cari kosakata"
      >
        <ListOrderControl onChange={setOrder} orders={ORDERS} value={order} />
      </ListToolbar>

      <section aria-label="Daftar kosakata" className="mt-3">
        {results.length > 0 ? (
          <PagedList
            items={results}
            label="Halaman kosakata"
            listId="vocabulary"
            resetKey={`${JSON.stringify(filters)}|${order === 'random' ? `random|${seed}` : order}`}
            unit="kata"
          >
            {(pageItems) => <VocabularyList items={pageItems} getStatus={getStatus} isFavorite={isFavorite} />}
          </PagedList>
        ) : (
          <Card>
            <EmptyState
              title="Kosakata tidak ditemukan"
              description="Coba kata Jepang, bacaan, romaji, atau arti lain, atau bersihkan filter."
              action={<Button onClick={() => setFilters(initialFilters)}>Reset pencarian</Button>}
            />
          </Card>
        )}
      </section>

      <Sheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filter kosakata"
        footer={(
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={resetFilters}>
              <RotateCcw size={16} aria-hidden="true" /> Reset
            </Button>
            <Button onClick={() => setFiltersOpen(false)}>Tampilkan {results.length} kata</Button>
          </div>
        )}
      >
        <VocabularyFilters filters={filters} onChange={changeFilter} types={types} />
      </Sheet>
    </div>
  )
}
