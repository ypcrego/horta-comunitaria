import type { InventoryItem, InventoryMovement, InventoryState } from '@/shared/types'
import { INVENTORY_STORAGE_KEY } from '@/shared/constants'
import { createLocalStorageStore, isFiniteNumber, isRecord } from '@/shared/utils'
import { createInitialInventoryState } from './inventory'

function isInventoryItem(value: unknown): value is InventoryItem {
  if (!isRecord(value)) return false
  return (
    isFiniteNumber(value.id) &&
    typeof value.name === 'string' &&
    typeof value.category === 'string' &&
    isFiniteNumber(value.totalQuantity) &&
    isFiniteNumber(value.availableQuantity)
  )
}

function isInventoryMovement(value: unknown): value is InventoryMovement {
  if (!isRecord(value)) return false
  return (
    isFiniteNumber(value.id) &&
    isFiniteNumber(value.itemId) &&
    typeof value.itemName === 'string' &&
    (value.type === 'retirada' || value.type === 'devolucao' || value.type === 'cadastro') &&
    isFiniteNumber(value.quantity) &&
    typeof value.actor === 'string' &&
    typeof value.createdAt === 'string' &&
    (value.status === 'ativa' || value.status === 'concluida') &&
    (value.relatedMovementId === undefined || isFiniteNumber(value.relatedMovementId))
  )
}

export function isInventoryState(value: unknown): value is InventoryState {
  if (!isRecord(value)) return false
  if (!Array.isArray(value.items) || !Array.isArray(value.movements)) return false
  return value.items.every(isInventoryItem) && value.movements.every(isInventoryMovement)
}

const inventoryStore = createLocalStorageStore<InventoryState>({
  key: INVENTORY_STORAGE_KEY,
  fallback: createInitialInventoryState,
  parse: (value) => (isInventoryState(value) ? value : null),
})

export function loadInventoryState(): InventoryState {
  return inventoryStore.load()
}

export function saveInventoryState(state: InventoryState): boolean {
  return inventoryStore.save(state)
}

export function clearInventoryState(): void {
  inventoryStore.clear()
}
