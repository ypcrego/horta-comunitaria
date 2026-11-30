import { useRef, useState } from 'react'
import type { InventoryState } from '@/shared/types'
import { LOCAL_STORAGE_SAVE_ERROR } from '@/shared/utils'
import {
  addInventoryItem as addInventoryItemToState,
  approveLoan as approveLoanInState,
  requestItem as requestItemInState,
  returnLoan as returnLoanInState,
  type NewInventoryItemInput,
} from '../lib/inventory'
import { loadInventoryState, saveInventoryState } from '../lib/inventoryStorage'

export function useInventory() {
  const [state, setState] = useState<InventoryState>(loadInventoryState)
  const stateRef = useRef(state)

  function commit(nextState: InventoryState): string | null {
    if (!saveInventoryState(nextState)) return LOCAL_STORAGE_SAVE_ERROR

    stateRef.current = nextState
    setState(nextState)
    return null
  }

  function requestItem(itemId: number, quantity: number, requester: string): string | null {
    const result = requestItemInState(stateRef.current, itemId, quantity, requester)
    if (result.error) return result.error
    return commit(result.state)
  }

  function approveLoan(loanId: number, actor: string): string | null {
    const result = approveLoanInState(stateRef.current, loanId, actor)
    if (result.error) return result.error
    return commit(result.state)
  }

  function returnLoan(loanId: number, actor: string): string | null {
    const result = returnLoanInState(stateRef.current, loanId, actor)
    if (result.error) return result.error
    return commit(result.state)
  }

  function addItem(input: NewInventoryItemInput, actor: string): string | null {
    const result = addInventoryItemToState(stateRef.current, input, actor)
    if (result.error) return result.error
    return commit(result.state)
  }

  return {
    items: state.items,
    movements: state.movements,
    requestItem,
    approveLoan,
    returnLoan,
    addItem,
  }
}
