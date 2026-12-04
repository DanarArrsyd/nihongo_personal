import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import Button from '../../components/ui/Button'
import ListToolbar from '../../components/ui/ListToolbar'
import Sheet from '../../components/ui/Sheet'
import ModulePageHeader from '../learn/components/ModulePageHeader'
import GrammarFilters from './components/GrammarFilters'
import GrammarList from './components/GrammarList'
import { filterGrammar, getGrammar, getGrammarLevels } from './services/grammarData'

const initialFilters = { level: 'all', query: '' }

export default function GrammarPage() {
  const [filters, setFilters] = useState(initialFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const levels = getGrammarLevels()
  const results = filterGrammar(getGrammar(), filters)

  function changeFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }))
  }

  return (
    <div className="page-frame pt-4 sm:pt-8">
      <ModulePageHeader
        japanese="文法"
        title="Tata bahasa"
        description="Pola kalimat dasar dengan rumus yang jelas, arti, dan contoh."
      />

      <ListToolbar
        activeFilterCount={Number(filters.level !== 'all')}
        onOpenFilters={() => setFiltersOpen(true)}
        onQueryChange={(value) => changeFilter('query', value)}
        placeholder="～たい, ingin, Verb"
        query={filters.query}
        resultLabel={`${results.length} pola`}
        searchLabel="Cari pola tata bahasa"
      />

      <section aria-label="Daftar pola tata bahasa" className="mt-3">
        <GrammarList items={results} />
      </section>

      <Sheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filter tata bahasa"
        footer={(
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => changeFilter('level', 'all')}>
              <RotateCcw size={16} aria-hidden="true" /> Reset
            </Button>
            <Button onClick={() => setFiltersOpen(false)}>Tampilkan {results.length} pola</Button>
          </div>
        )}
      >
        <GrammarFilters levels={levels} selectedLevel={filters.level} onLevelChange={(value) => changeFilter('level', value)} />
      </Sheet>
    </div>
  )
}
