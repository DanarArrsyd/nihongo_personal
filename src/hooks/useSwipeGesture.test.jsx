import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import useSwipeGesture from './useSwipeGesture'

function pointer(clientX, clientY, extra = {}) {
  return {
    button: 0,
    clientX,
    clientY,
    currentTarget: { setPointerCapture: vi.fn() },
    pointerId: 1,
    pointerType: 'touch',
    target: document.body,
    timeStamp: 0,
    ...extra,
  }
}

function setup(options = {}) {
  const onSwipe = vi.fn()
  const onTap = vi.fn()
  const hook = renderHook(() => useSwipeGesture({ directions: ['left', 'right'], onSwipe, onTap, ...options }))
  return { hook, onSwipe, onTap }
}

function drag(hook, points) {
  const [first, ...rest] = points
  act(() => hook.result.current.handlers.onPointerDown(first))
  rest.slice(0, -1).forEach((point) => act(() => hook.result.current.handlers.onPointerMove(point)))
  act(() => hook.result.current.handlers.onPointerUp(rest.at(-1)))
}

describe('useSwipeGesture', () => {
  it('reports a swipe past the threshold', () => {
    const { hook, onSwipe, onTap } = setup()
    drag(hook, [pointer(100, 100), pointer(160, 100, { timeStamp: 200 }), pointer(220, 105, { timeStamp: 400 })])
    expect(onSwipe).toHaveBeenCalledWith('right')
    expect(onTap).not.toHaveBeenCalled()
    expect(hook.result.current.offset).toEqual({ x: 0, y: 0 })
  })

  it('follows the pointer on allowed axes while dragging', () => {
    const { hook } = setup()
    act(() => hook.result.current.handlers.onPointerDown(pointer(100, 100)))
    act(() => hook.result.current.handlers.onPointerMove(pointer(60, 140)))
    expect(hook.result.current.offset).toEqual({ x: -40, y: 0 })
    expect(hook.result.current.dragging).toBe(true)
  })

  it('springs back on a short slow drag', () => {
    const { hook, onSwipe, onTap } = setup()
    drag(hook, [pointer(100, 100), pointer(140, 100, { timeStamp: 500 }), pointer(150, 100, { timeStamp: 1000 })])
    expect(onSwipe).not.toHaveBeenCalled()
    expect(onTap).not.toHaveBeenCalled()
  })

  it('treats a tiny movement as a tap', () => {
    const { hook, onSwipe, onTap } = setup()
    drag(hook, [pointer(100, 100), pointer(104, 102, { timeStamp: 80 })])
    expect(onTap).toHaveBeenCalledTimes(1)
    expect(onSwipe).not.toHaveBeenCalled()
  })

  it('ignores a vertical swipe when only horizontal is allowed', () => {
    const { hook, onSwipe } = setup()
    drag(hook, [pointer(100, 100), pointer(100, 300, { timeStamp: 300 })])
    expect(onSwipe).not.toHaveBeenCalled()
  })

  it('cancels without reporting anything', () => {
    const { hook, onSwipe, onTap } = setup()
    act(() => hook.result.current.handlers.onPointerDown(pointer(100, 100)))
    act(() => hook.result.current.handlers.onPointerMove(pointer(220, 100)))
    act(() => hook.result.current.handlers.onPointerCancel(pointer(220, 100)))
    act(() => hook.result.current.handlers.onPointerUp(pointer(220, 100)))
    expect(onSwipe).not.toHaveBeenCalled()
    expect(onTap).not.toHaveBeenCalled()
    expect(hook.result.current.offset).toEqual({ x: 0, y: 0 })
  })

  it('ignores mouse when asked', () => {
    const { hook, onSwipe, onTap } = setup({ ignoreMouse: true })
    drag(hook, [pointer(100, 100, { pointerType: 'mouse' }), pointer(100, 100, { pointerType: 'mouse' })])
    drag(hook, [pointer(100, 100, { pointerType: 'mouse' }), pointer(300, 100, { pointerType: 'mouse', timeStamp: 200 })])
    expect(onTap).not.toHaveBeenCalled()
    expect(onSwipe).not.toHaveBeenCalled()
  })

  it('leaves taps on controls to the control but still swipes from them', () => {
    const { hook, onSwipe, onTap } = setup()
    const button = document.createElement('button')
    drag(hook, [pointer(100, 100, { target: button }), pointer(102, 100)])
    expect(onTap).not.toHaveBeenCalled()
    drag(hook, [pointer(100, 100, { target: button }), pointer(200, 100, { timeStamp: 200 }), pointer(250, 100, { timeStamp: 300 })])
    expect(onSwipe).toHaveBeenCalledWith('right')
  })

  it('captures the pointer only after it moves', () => {
    const { hook } = setup()
    const down = pointer(100, 100)
    act(() => hook.result.current.handlers.onPointerDown(down))
    expect(down.currentTarget.setPointerCapture).not.toHaveBeenCalled()
    act(() => hook.result.current.handlers.onPointerMove(pointer(140, 100)))
    expect(down.currentTarget.setPointerCapture).toHaveBeenCalledWith(1)
  })

  it('does nothing when disabled', () => {
    const { hook, onSwipe } = setup({ enabled: false })
    drag(hook, [pointer(100, 100), pointer(300, 100, { timeStamp: 200 })])
    expect(onSwipe).not.toHaveBeenCalled()
  })
})
