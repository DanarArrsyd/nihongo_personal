import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../../App'
import PersistenceProvider from '../persistence/PersistenceProvider'
import RelatedGrammar from './components/RelatedGrammar'

function renderRoute(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <PersistenceProvider>
        <App />
      </PersistenceProvider>
    </MemoryRouter>,
  )
}

describe('Grammar learning', () => {
  it('opens Grammar from Learn', () => {
    renderRoute('/learn')

    expect(screen.getByRole('link', { name: /^Tata bahasa/ })).toHaveAttribute(
      'href',
      '/learn/grammar',
    )
  })

  it('shows the 30-pattern Grammar index', () => {
    renderRoute('/learn/grammar')

    expect(screen.getByRole('heading', { name: 'Tata bahasa', level: 1 })).toBeVisible()
    expect(screen.getByText('30 pola')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Pelajari ～です — adalah; menyatakan identitas atau keadaan dengan sopan' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Pelajari ～たいです — ingin melakukan sesuatu' })).toBeVisible()
  })

  it('filters the curriculum by JLPT level', () => {
    renderRoute('/learn/grammar')

    fireEvent.click(screen.getByRole('button', { name: 'Filter' }))
    fireEvent.click(screen.getByRole('radio', { name: 'N5' }))
    expect(screen.getByRole('button', { name: 'Filter, 1 aktif' })).toBeInTheDocument()

    expect(screen.getAllByRole('link', { name: /^Pelajari / })).toHaveLength(12)
    expect(screen.getByText('Halaman 1 dari 3 · pola 1–12 dari 30')).toBeInTheDocument()
  })

  it('shows Grammar details, examples, and related links', () => {
    renderRoute('/learn/grammar/n5-grammar-012')

    expect(screen.getByRole('heading', { name: '～たいです', level: 1 })).toBeVisible()
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getByText('Verb stem')).toBeVisible()
    expect(screen.getByRole('group', { name: 'Verb stem + たいです' })).toBeVisible()
    expect(screen.getByText('ingin melakukan sesuatu')).toBeVisible()
    expect(screen.getByText('寿司を食べたいです。')).toBeVisible()
    expect(screen.getByText('すしをたべたいです。')).toBeVisible()
    expect(screen.getByText('Saya ingin makan sushi.')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Buka pola ～を' })).toHaveAttribute(
      'href',
      '/learn/grammar/n5-grammar-006',
    )
  })

  it('marks Japanese formula segments with Japanese language metadata', () => {
    renderRoute('/learn/grammar/n5-grammar-002')

    expect(screen.getByRole('group', { name: 'Noun + ではありません' })).toBeVisible()
    expect(screen.getByText('ではありません')).toHaveAttribute('lang', 'ja')
    expect(screen.getByText('ではありません')).toHaveClass('font-japanese')
  })

  it('shows an expanded pattern and its complete context', () => {
    renderRoute('/learn/grammar/n5-grammar-022')
    expect(screen.getByRole('heading', { name: '～てください', level: 1 })).toBeVisible()
    expect(screen.getByText('この本を読んでください。')).toBeVisible()
    expect(screen.getByText('このほんをよんでください。')).toBeVisible()
    expect(screen.getByText('Tolong baca buku ini.')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Buka pola ～ないでください' }))
      .toHaveAttribute('href', '/learn/grammar/n5-grammar-026')
  })

  it('shows safe recovery for an invalid Grammar ID', () => {
    renderRoute('/learn/grammar/not-real')

    expect(screen.getByRole('heading', { name: 'Pola tidak ditemukan' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Kembali ke Tata bahasa' })).toHaveAttribute(
      'href',
      '/learn/grammar',
    )
  })

  it('explains when a pattern has no related Grammar entries', () => {
    render(
      <MemoryRouter>
        <RelatedGrammar items={[]} />
      </MemoryRouter>,
    )

    expect(screen.getByText('Belum ada pola terkait dalam kurikulum ini.')).toBeVisible()
    expect(screen.queryByRole('link', { name: /^Buka pola / })).not.toBeInTheDocument()
  })
})
