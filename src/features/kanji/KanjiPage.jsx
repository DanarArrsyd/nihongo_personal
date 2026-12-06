import { useState } from 'react'
import PagedList from '../../components/navigation/PagedList'
import EmptyState from '../../components/feedback/EmptyState'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import ListToolbar from '../../components/ui/ListToolbar'
import useListOrder from '../../hooks/useListOrder'
import { applyListOrder, LIST_ORDERS } from '../../utils/listOrder'
import ListOrderControl from '../learn/components/ListOrderControl'
import ModulePageHeader from '../learn/components/ModulePageHeader'
import KanjiDataNotice from './components/KanjiDataNotice'
import KanjiGrid from './components/KanjiGrid'
import { filterKanji, getKanji } from './services/kanjiData'

const ORDERS = [LIST_ORDERS.curriculum, LIST_ORDERS.random]

export default function KanjiPage() {
  const [query, setQuery] = useState('')
  const { order, seed, setOrder } = useListOrder('kanji', ORDERS)
  const results = applyListOrder(filterKanji(getKanji(), query), order, { seed })

  return (
    <div className="page-frame pt-4 sm:pt-8">
      <ModulePageHeader
        japanese="漢字"
        title="Kanji"
        description="Lihat setiap karakter, lalu hubungkan arti dan bacaannya dengan kata yang kamu kenal."
      />

      <ListToolbar
        onQueryChange={setQuery}
        placeholder="食, makan, ショク"
        query={query}
        resultLabel={`${results.length} kanji`}
        searchLabel="Cari kanji"
      >
        <ListOrderControl onChange={setOrder} orders={ORDERS} value={order} />
      </ListToolbar>

      <section aria-label="Koleksi kanji" className="mt-3">
        {results.length > 0 ? (
          <PagedList items={results} label="Halaman kanji" listId="kanji" pageSize={24} resetKey={`${query}|${order === 'random' ? `random|${seed}` : order}`} unit="kanji">
            {(pageItems) => <KanjiGrid items={pageItems} />}
          </PagedList>
        ) : (
          <Card>
            <EmptyState
              title="Kanji tidak ditemukan"
              description="Coba karakter, arti, atau bacaan lain."
              action={<Button onClick={() => setQuery('')}>Reset pencarian</Button>}
            />
          </Card>
        )}
      </section>
      <KanjiDataNotice />
    </div>
  )
}
