import { useState } from 'react'
import EmptyState from '../../components/feedback/EmptyState'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import ListToolbar from '../../components/ui/ListToolbar'
import ModulePageHeader from '../learn/components/ModulePageHeader'
import KanjiDataNotice from './components/KanjiDataNotice'
import KanjiGrid from './components/KanjiGrid'
import { filterKanji, getKanji } from './services/kanjiData'

export default function KanjiPage() {
  const [query, setQuery] = useState('')
  const results = filterKanji(getKanji(), query)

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
      />

      <section aria-label="Koleksi kanji" className="mt-3">
        {results.length > 0 ? (
          <KanjiGrid items={results} />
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
