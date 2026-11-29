import type { Canteiro, CanteirosState, PlantingRecord } from '@/shared/types'
import { CANTEIROS_STORAGE_KEY } from '@/shared/constants'
import {
  createLocalStorageStore,
  isFiniteNumber,
  isNotNull,
  isRecord,
} from '@/shared/utils'
import {
  createInitialCanteirosState,
  isCanteiroStatus,
  isPlantingRecordType,
  isValidDateString,
} from './canteiros'

function normalizeCanteiro(value: unknown): Canteiro | null {
  if (!isRecord(value)) return null
  if (
    !isFiniteNumber(value.id) ||
    typeof value.name !== 'string' ||
    typeof value.sector !== 'string' ||
    typeof value.currentCulture !== 'string' ||
    !isCanteiroStatus(value.status) ||
    typeof value.responsible !== 'string' ||
    !(value.plantedAt === null || isValidDateString(value.plantedAt))
  ) {
    return null
  }

  return {
    id: value.id,
    name: value.name,
    sector: value.sector,
    currentCulture: value.currentCulture,
    status: value.status,
    responsible: value.responsible,
    plantedAt: value.plantedAt,
  }
}

function normalizePlantingRecord(value: unknown): PlantingRecord | null {
  if (!isRecord(value)) return null
  if (
    !isFiniteNumber(value.id) ||
    !isFiniteNumber(value.canteiroId) ||
    typeof value.canteiroName !== 'string' ||
    typeof value.sector !== 'string' ||
    !isPlantingRecordType(value.type) ||
    typeof value.culture !== 'string' ||
    !(value.quantityKg === null || isFiniteNumber(value.quantityKg)) ||
    typeof value.notes !== 'string' ||
    typeof value.actor !== 'string' ||
    typeof value.createdAt !== 'string'
  ) {
    return null
  }

  const legacyDate = value.createdAt.slice(0, 10)
  let date: string | null = null
  if (typeof value.date === 'string') {
    date = value.date
  } else if (isValidDateString(legacyDate)) {
    date = legacyDate
  }
  if (!isValidDateString(date)) return null

  return {
    id: value.id,
    canteiroId: value.canteiroId,
    canteiroName: value.canteiroName,
    sector: value.sector,
    type: value.type,
    culture: value.culture,
    date,
    quantityKg: value.quantityKg,
    notes: value.notes,
    actor: value.actor,
    createdAt: value.createdAt,
  }
}

function normalizeCanteirosState(value: unknown): CanteirosState | null {
  if (!isRecord(value)) return null
  if (!Array.isArray(value.canteiros) || !Array.isArray(value.records)) return null

  const canteiros = value.canteiros.map(normalizeCanteiro)
  if (canteiros.some((canteiro) => canteiro === null)) return null

  const records = value.records.map(normalizePlantingRecord)
  if (records.some((record) => record === null)) return null

  return {
    canteiros: canteiros.filter(isNotNull),
    records: records.filter(isNotNull),
  }
}

export function isCanteirosState(value: unknown): value is CanteirosState {
  return normalizeCanteirosState(value) !== null
}

const canteirosStore = createLocalStorageStore<CanteirosState>({
  key: CANTEIROS_STORAGE_KEY,
  fallback: createInitialCanteirosState,
  parse: normalizeCanteirosState,
})

export function loadCanteirosState(): CanteirosState {
  return canteirosStore.load()
}

export function saveCanteirosState(state: CanteirosState): boolean {
  return canteirosStore.save(state)
}

export function clearCanteirosState(): void {
  canteirosStore.clear()
}
