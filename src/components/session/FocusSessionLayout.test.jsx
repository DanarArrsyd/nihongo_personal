import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import AppShell from '../layout/AppShell'
import FocusSessionLayout from './FocusSessionLayout'

vi.mock('../../db/reviewRepository.js', async (importOriginal) => ({
  ...(await importOriginal()),
  listDueReviews: () => Promise.resolve([]),
}))

function renderLayout(props = {}) {
  return render(
    <MemoryRouter initialEntries={['/session']}>
      <Routes>
        <Route element={<AppShell />}>
          <Route
            path="/session"
            element={(
              <FocusSessionLayout
                title="Mixed Quiz"
                exitTo="/practice"
                progress={{ current: 3, total: 10 }}
                footer={<button type="button">Soal berikutnya</button>}
                {...props}
              >
                <p>Isi soal</p>
              </FocusSessionLayout>
            )}
          />
          <Route path="/practice" element={<h1>Latihan</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('FocusSessionLayout', () => {
  it('turns on focus mode and shows title, position, and progress', () => {
    renderLayout()

    expect(document.querySelector('.app-shell')).toHaveAttribute('data-focus', 'true')
    expect(screen.getByRole('heading', { name: 'Mixed Quiz', level: 1 })).toBeVisible()
    expect(screen.getByText('3/10')).toBeVisible()
    expect(screen.getByRole('progressbar', { name: 'Kemajuan sesi' })).toHaveAttribute('aria-valuenow', '30')
    expect(screen.getByRole('button', { name: 'Soal berikutnya' })).toBeVisible()
  })

  it('leaves directly when there is nothing to confirm and restores the shell', () => {
    renderLayout()

    fireEvent.click(screen.getByRole('button', { name: 'Keluar dari sesi' }))

    expect(screen.getByRole('heading', { name: 'Latihan' })).toBeVisible()
    expect(document.querySelector('.app-shell')).not.toHaveAttribute('data-focus')
  })

  it('asks before leaving an unfinished session and can continue or leave', () => {
    renderLayout({ confirmExit: true })

    fireEvent.click(screen.getByRole('button', { name: 'Keluar dari sesi' }))
    expect(screen.getByRole('dialog', { name: 'Keluar dari sesi?' })).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Lanjut belajar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Isi soal')).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Keluar dari sesi' }))
    fireEvent.click(screen.getByRole('button', { name: 'Keluar' }))
    expect(screen.getByRole('heading', { name: 'Latihan' })).toBeVisible()
  })
})
