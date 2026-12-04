import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { formatBadgeCount } from '../../config/navigation'
import BottomTabBar from './BottomTabBar'

function renderTabBar(dueReviewCount) {
  return render(
    <MemoryRouter initialEntries={['/learn']}>
      <BottomTabBar dueReviewCount={dueReviewCount} />
    </MemoryRouter>,
  )
}

describe('BottomTabBar', () => {
  it('announces the due review count in the Review tab name', () => {
    renderTabBar(3)

    expect(screen.getByRole('link', { name: 'Review, 3 jatuh tempo' })).toHaveAttribute('href', '/review')
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('shows no badge when nothing is due', () => {
    renderTabBar(0)

    expect(screen.getByRole('link', { name: 'Review' })).toBeInTheDocument()
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })

  it('caps large badge counts', () => {
    expect(formatBadgeCount(7)).toBe('7')
    expect(formatBadgeCount(250)).toBe('99+')
  })
})
