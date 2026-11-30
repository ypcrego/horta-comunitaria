export const LOCAL_STORAGE_SAVE_ERROR =
  'Não foi possível salvar os dados neste navegador. Tente novamente.'

export interface LocalStorageStore<Value> {
  load: () => Value
  save: (value: Value) => boolean
  clear: () => void
}

export function createLocalStorageStore<Value>({
  key,
  fallback,
  parse,
}: {
  key: string
  fallback: () => Value
  parse: (value: unknown) => Value | null
}): LocalStorageStore<Value> {
  return {
    load() {
      if (typeof window === 'undefined') return fallback()

      try {
        const rawState = window.localStorage.getItem(key)
        if (!rawState) return fallback()

        const parsed: unknown = JSON.parse(rawState)
        return parse(parsed) ?? fallback()
      } catch {
        return fallback()
      }
    },

    save(value) {
      if (typeof window === 'undefined') return false

      try {
        window.localStorage.setItem(key, JSON.stringify(value))
        return true
      } catch {
        return false
      }
    },

    clear() {
      if (typeof window === 'undefined') return
      try {
        window.localStorage.removeItem(key)
      } catch {
        // Ignora ambientes em que o localStorage não está disponível.
      }
    },
  }
}
