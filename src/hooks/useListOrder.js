import { useState } from 'react'
import { LIST_ORDERS } from '../utils/listOrder'

const STORAGE_PREFIX = 'nihongo-list-order:'

function readOrder(listId, allowed) {
  try {
    const value = window.localStorage.getItem(`${STORAGE_PREFIX}${listId}`)
    return allowed.includes(value) ? value : LIST_ORDERS.curriculum
  } catch {
    return LIST_ORDERS.curriculum
  }
}

/**
 * Remembers the chosen list order per list and gives each visit its own random seed,
 * so "Acak" shows a new order every time the page opens but stays stable while it is open.
 */
export default function useListOrder(listId, allowed = [LIST_ORDERS.curriculum, LIST_ORDERS.random]) {
  const [order, setOrderState] = useState(() => readOrder(listId, allowed))
  const [seed] = useState(() => Math.floor(Math.random() * 2 ** 31))

  function setOrder(nextOrder) {
    setOrderState(nextOrder)
    try {
      window.localStorage.setItem(`${STORAGE_PREFIX}${listId}`, nextOrder)
    } catch (error) {
      console.warn('List order could not be saved', error)
    }
  }

  return { order, seed, setOrder }
}
