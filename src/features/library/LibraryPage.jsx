import { useMemo, useState } from 'react'
import PagedList from '../../components/navigation/PagedList'
import { useSearchParams } from 'react-router-dom'

import EmptyState from '../../components/feedback/EmptyState'
import LoadingState from '../../components/feedback/LoadingState'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import ListToolbar from '../../components/ui/ListToolbar'
import LibraryFilters from './components/LibraryFilters'
import LibraryResults from './components/LibraryResults'
import {
  countLibraryCategories,
  createLibraryCatalog,
  filterLibraryCatalog,
} from './services/libraryCatalog'
import useLibraryFavorites from './useLibraryFavorites'

const initialFilters = { category: 'all', favoritesOnly: false, query: '' }
const catalog = createLibraryCatalog()
const categoryCounts = countLibraryCategories(catalog)

function LoadError({ onRetry }) {
  return (
    <div className="page-frame">
      <Card>
        <EmptyState
          title="Favorit belum bisa dimuat"
          description="Pustaka tetap aman, tetapi koneksi ke penyimpanan lokal sedang bermasalah. Coba muat ulang data favorit."
          action={<Button onClick={onRetry}>Coba lagi</Button>}
        />
      </Card>
    </div>
  )
}

export default function LibraryPage({ useFavorites = useLibraryFavorites }) {
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState(() => ({ ...initialFilters, query: searchParams.get('q') ?? '' }))
  const { favoriteKeys, retry, status, toggleFavorite } = useFavorites()
  const results = useMemo(
    () => filterLibraryCatalog(catalog, filters, favoriteKeys),
    [favoriteKeys, filters],
  )

  function changeFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }))
  }

  if (status === 'loading') return <div className="page-frame"><LoadingState label="Memuat pustaka" /></div>
  if (status === 'error') return <LoadError onRetry={retry} />

  return (
    <div className="page-frame pt-4 sm:pt-8">
      <header className="pb-1">
        <p lang="ja" className="font-japanese text-sm font-medium text-accent">資料</p>
        <h1 className="mt-0.5 text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">Pustaka</h1>
        <p className="mt-1.5 max-w-xl text-sm leading-6 text-ink-muted sm:text-base">
          Satu indeks untuk {categoryCounts.vocabulary} kosakata, {categoryCounts.kanji} kanji, dan {categoryCounts.grammar} pola tata bahasa.
        </p>
      </header>

      <ListToolbar
        onQueryChange={(value) => changeFilter('query', value)}
        placeholder="食べる, たべる, taberu, makan"
        query={filters.query}
        resultLabel={`${results.length} dari ${catalog.length} referensi`}
        searchLabel="Cari referensi"
      >
        <LibraryFilters filters={filters} onChange={changeFilter} />
      </ListToolbar>

      <section aria-label="Hasil pustaka" className="mt-3 min-w-0">
        {results.length > 0 ? (
          <PagedList items={results} label="Halaman pustaka" listId="library" resetKey={JSON.stringify(filters)} unit="referensi">
            {(pageItems) => (
              <LibraryResults
                favoriteKeys={favoriteKeys}
                items={pageItems}
                onToggleFavorite={toggleFavorite}
              />
            )}
          </PagedList>
        ) : (
          <Card>
            <EmptyState
              title={filters.favoritesOnly ? 'Belum ada favorit yang cocok' : 'Referensi tidak ditemukan'}
              description="Coba kata Jepang, kana, romaji, arti lain, atau bersihkan filter yang aktif."
              action={<Button onClick={() => setFilters(initialFilters)}>Reset pencarian</Button>}
            />
          </Card>
        )}
      </section>
    </div>
  )
}
