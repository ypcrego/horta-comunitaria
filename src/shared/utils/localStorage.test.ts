import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createLocalStorageStore } from './localStorage'

type TestState = {
  items: { id: number; name: string }[]
}

const STORAGE_KEY = 'horta-comunitaria:test-store'

function parseState(value: unknown): TestState | null {
  if (typeof value !== 'object' || value === null) return null
  const candidate = value as { items?: unknown }
  if (!Array.isArray(candidate.items)) return null

  const items = candidate.items.filter(
    (item): item is { id: number; name: string } =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as { id?: unknown }).id === 'number' &&
      typeof (item as { name?: unknown }).name === 'string',
  )

  return items.length === candidate.items.length ? { items } : null
}

function createStore() {
  return createLocalStorageStore<TestState>({
    key: STORAGE_KEY,
    fallback: () => ({ items: [] }),
    parse: parseState,
  })
}

describe('createLocalStorageStore', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    window.localStorage.clear()
  })

  it('retorna o fallback quando não há dados salvos', () => {
    expect(createStore().load()).toEqual({ items: [] })
  })

  it('salva e restaura um estado válido', () => {
    const store = createStore()
    const state: TestState = { items: [{ id: 2, name: 'Enxada' }] }

    expect(store.save(state)).toBe(true)
    expect(store.load()).toEqual(state)
  })

  it('retorna o fallback para JSON inválido', () => {
    window.localStorage.setItem(STORAGE_KEY, '{conteudo-invalido')

    expect(createStore().load()).toEqual({ items: [] })
  })

  it('retorna o fallback quando o parser rejeita o estado', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: [{ id: 'x' }] }))

    expect(createStore().load()).toEqual({ items: [] })
  })

  it('retorna false quando a gravação falha', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })

    expect(createStore().save({ items: [{ id: 1, name: 'Pá' }] })).toBe(false)
  })

  it('remove o estado salvo', () => {
    const store = createStore()
    store.save({ items: [{ id: 1, name: 'Pá' }] })

    store.clear()

    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull()
  })
})
