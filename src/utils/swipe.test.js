import { describe, expect, it } from 'vitest'
import { clampOffset, getDominantDirection, getSwipeDirection } from './swipe'

describe('swipe utilities', () => {
  it('picks the dominant axis', () => {
    expect(getDominantDirection({ dx: 0, dy: 0 })).toBeNull()
    expect(getDominantDirection({ dx: 40, dy: 10 })).toBe('right')
    expect(getDominantDirection({ dx: -40, dy: 10 })).toBe('left')
    expect(getDominantDirection({ dx: 5, dy: -30 })).toBe('up')
  })

  it('needs the threshold distance', () => {
    expect(getSwipeDirection({ dx: 89, dy: 0 })).toBeNull()
    expect(getSwipeDirection({ dx: 90, dy: 0 })).toBe('right')
    expect(getSwipeDirection({ dx: -120, dy: 20 })).toBe('left')
  })

  it('ignores directions that are not allowed', () => {
    expect(getSwipeDirection({ dx: 0, dy: -150 }, { directions: ['left', 'right'] })).toBeNull()
    expect(getSwipeDirection({ dx: 0, dy: 150 }, { directions: ['down'] })).toBe('down')
  })

  it('accepts a fast flick over a short distance', () => {
    expect(getSwipeDirection({ dx: 40, dy: 0, velocity: 0.8 })).toBe('right')
    expect(getSwipeDirection({ dx: 20, dy: 0, velocity: 2 })).toBeNull()
    expect(getSwipeDirection({ dx: 40, dy: 0, velocity: 0.2 })).toBeNull()
  })

  it('clamps the offset to allowed axes', () => {
    expect(clampOffset({ dx: 30, dy: 50 }, ['left', 'right'])).toEqual({ x: 30, y: 0 })
    expect(clampOffset({ dx: 30, dy: -50 }, ['down'])).toEqual({ x: 0, y: 0 })
    expect(clampOffset({ dx: 30, dy: 50 })).toEqual({ x: 30, y: 50 })
  })
})
