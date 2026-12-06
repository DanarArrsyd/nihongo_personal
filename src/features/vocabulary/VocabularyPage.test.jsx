import { fireEvent, render, screen, waitForElementToBeRemoved } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../../App'
import PersistenceProvider from '../persistence/PersistenceProvider'

vi.mock('../../db/progressRepository', () => ({
  listAllProgress: () => Promise.resolve([]),
  getProgress: () => Promise.resolve(null),
  listProgress: () => Promise.resolve([]),
  setProgressStatus: () => Promise.resolve(),
}))

// The shell's review badge reads IndexedDB, which this page test does not provide.
vi.mock('../../db/reviewRepository', async (importOriginal) => ({
  ...(await importOriginal()),
  listDueReviews: () => Promise.resolve([]),
}))

vi.mock('../../db/favoritesRepository', () => ({
  listFavorites: () => Promise.resolve([]),
  setFavorite: () => Promise.resolve(),
}))

async function renderRoute(path) {
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <PersistenceProvider>
        <App />
      </PersistenceProvider>
    </MemoryRouter>,
  )

  const loadingState = screen.queryByTestId('loading-skeletons')
  if (loadingState) await waitForElementToBeRemoved(loadingState)

  return view
}

describe('Vocabulary learning', () => {
  it('opens Vocabulary from Learn', async () => {
    await renderRoute('/learn')

    expect(screen.getByRole('link', { name: /^Kosakata/ })).toHaveAttribute(
      'href',
      '/learn/vocabulary',
    )
  })

  it('shows the N5 vocabulary index', async () => {
    await renderRoute('/learn/vocabulary')

    expect(screen.getByRole('heading', { name: 'Kosakata', level: 1 })).toBeVisible()
    expect(screen.getByText('300 kata')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Pelajari 食べる' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Pelajari 学校' })).toBeVisible()
    expect(screen.getAllByRole('link', { name: /^Pelajari / })).toHaveLength(20)
    expect(screen.getByRole('button', { name: 'Halaman 15' })).toBeInTheDocument()
    for (let step = 0; step < 4; step += 1) fireEvent.click(screen.getByRole('button', { name: /Berikutnya/ }))
    expect(screen.getByRole('link', { name: 'Pelajari 便利' })).toBeVisible()
    expect(screen.getByText('Halaman 5 dari 15 · kata 81–100 dari 300')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Sebelumnya/ }))
    expect(screen.getByText('Halaman 4 dari 15 · kata 61–80 dari 300')).toBeInTheDocument()
    window.sessionStorage.clear()
  })

  it('starts again at page 1 after a new search', async () => {
    await renderRoute('/learn/vocabulary')
    fireEvent.click(screen.getByRole('button', { name: /Berikutnya/ }))
    expect(screen.getByText('Halaman 2 dari 15 · kata 21–40 dari 300')).toBeInTheDocument()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Cari kosakata' }), { target: { value: 'hari' } })
    expect(screen.queryByText(/Halaman 2 dari/)).not.toBeInTheDocument()
    window.sessionStorage.clear()
  })

  it.each(['食べ', 'たべ', 'TABERU', 'makan'])(
    'searches vocabulary using %s',
    async (query) => {
      await renderRoute('/learn/vocabulary')

      fireEvent.change(screen.getByRole('searchbox', { name: 'Cari kosakata' }), {
        target: { value: query },
      })

      expect(screen.getByRole('link', { name: 'Pelajari 食べる' })).toBeVisible()
      expect(screen.queryByRole('link', { name: 'Pelajari 飲む' })).not.toBeInTheDocument()
    },
  )

  it('filters vocabulary by word type', async () => {
    await renderRoute('/learn/vocabulary')

    fireEvent.click(screen.getByRole('button', { name: 'Filter' }))
    fireEvent.click(screen.getByRole('radio', { name: 'adjective' }))

    expect(screen.getByText('41 kata')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Pelajari 大きい' })).toBeVisible()
    expect(screen.queryByRole('link', { name: 'Pelajari 食べる' })).not.toBeInTheDocument()
  })

  it('recovers from an empty search', async () => {
    await renderRoute('/learn/vocabulary')

    fireEvent.change(screen.getByRole('searchbox', { name: 'Cari kosakata' }), {
      target: { value: 'tidak-ada' },
    })

    expect(screen.getByRole('heading', { name: 'Kosakata tidak ditemukan' })).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Reset pencarian' }))
    expect(screen.getByText('300 kata')).toBeVisible()
  })

  it('shows vocabulary detail and example sentence', async () => {
    await renderRoute('/learn/vocabulary/n5-vocab-001')

    expect(screen.getByRole('heading', { name: '食べる', level: 1 })).toBeVisible()
    expect(screen.getByText('たべる')).toBeVisible()
    expect(screen.getByText('taberu')).toBeVisible()
    expect(screen.getByText('makan')).toBeVisible()
    expect(screen.getByText('私はパンを食べます。')).toBeVisible()
    expect(screen.getByText('Saya makan roti.')).toBeVisible()
  })

  it('opens an added word with its reading, meaning, and example', async () => {
    await renderRoute('/learn/vocabulary/n5-vocab-100')
    expect(screen.getByRole('heading', { name: '便利', level: 1 })).toBeVisible()
    expect(screen.getByText('べんり')).toBeVisible()
    expect(screen.getByText('benri')).toBeVisible()
    expect(screen.getByText('praktis; mudah digunakan')).toBeVisible()
    expect(screen.getByText('このかばんは便利です。')).toBeVisible()
    expect(screen.getByRole('radio', { name: 'Baru' })).toBeChecked()
  })

  it('shows both example sentences for a batch 1 word', async () => {
    await renderRoute('/learn/vocabulary/n5-vocab-150')
    expect(screen.getByRole('heading', { name: '休み', level: 1 })).toBeVisible()
    expect(screen.getByText('libur; istirahat')).toBeVisible()
    expect(screen.getByText('明日は休みです。')).toBeVisible()
    expect(screen.getByText('昼休みに本を読みます。')).toBeVisible()
    expect(screen.getByText('Saya membaca buku saat istirahat siang.')).toBeVisible()
  })

  it('keeps favorite and learning status during route navigation', async () => {
    await renderRoute('/learn/vocabulary/n5-vocab-001')

    fireEvent.click(screen.getByRole('button', { name: 'Tambah 食べる ke favorit' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Sedang dipelajari' }))
    fireEvent.click(screen.getByRole('link', { name: 'Kembali ke Kosakata' }))
    fireEvent.click(screen.getByRole('link', { name: 'Pelajari 食べる' }))

    expect(screen.getByRole('button', { name: 'Hapus 食べる dari favorit' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('radio', { name: 'Sedang dipelajari' })).toBeChecked()
  })

  it('shows pronunciation fallback without browser speech support', async () => {
    await renderRoute('/learn/vocabulary/n5-vocab-001')

    fireEvent.click(screen.getByRole('button', { name: 'Dengarkan 食べる' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Pelafalan bahasa Jepang belum tersedia di browser ini.',
    )
  })

  it('shows safe recovery for an invalid vocabulary ID', async () => {
    await renderRoute('/learn/vocabulary/not-real')

    expect(screen.getByRole('heading', { name: 'Kosakata tidak ditemukan' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Kembali ke Kosakata' })).toHaveAttribute(
      'href',
      '/learn/vocabulary',
    )
  })

  it('shows the active filter count and pages between words', async () => {
    await renderRoute('/learn/vocabulary')

    fireEvent.click(screen.getByRole('button', { name: 'Filter' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Baru' }))
    fireEvent.click(screen.getByRole('button', { name: /^Tampilkan \d+ kata$/ }))
    expect(screen.getByRole('button', { name: 'Filter, 1 aktif' })).toBeVisible()

    fireEvent.click(screen.getByRole('link', { name: 'Pelajari 食べる' }))
    expect(screen.getAllByText('1 dari 300').length).toBeGreaterThan(0)
    expect(screen.queryByRole('link', { name: /^Sebelumnya:/ })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: /^Berikutnya:/ }))
    expect(screen.getAllByText('2 dari 300').length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: 'Sebelumnya: 食べる' })).toBeVisible()
  })

  it('remembers the list order and shuffles on Acak', async () => {
    await renderRoute('/learn/vocabulary')

    fireEvent.click(screen.getByRole('radio', { name: 'Acak' }))
    expect(screen.getByRole('radio', { name: 'Acak' })).toHaveAttribute('aria-checked', 'true')
    expect(window.localStorage.getItem('nihongo-list-order:vocabulary')).toBe('random')
    expect(screen.getByText('300 kata')).toBeVisible()

    fireEvent.click(screen.getByRole('radio', { name: 'Kurikulum' }))
    const firstLink = screen.getAllByRole('link', { name: /^Pelajari / })[0]
    expect(firstLink).toHaveAccessibleName('Pelajari 食べる')
    window.localStorage.removeItem('nihongo-list-order:vocabulary')
  })
})

