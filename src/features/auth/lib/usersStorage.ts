import type { AuthUsersState, ManagedUser } from '@/shared/types'
import { AUTH_STORAGE_KEY } from '@/shared/constants'
import { createLocalStorageStore, isFiniteNumber, isRecord } from '@/shared/utils'
import { createInitialUsersState, isValidPermission, isValidRole } from './users'

function isManagedUser(value: unknown): value is ManagedUser {
  if (!isRecord(value)) return false
  return (
    isFiniteNumber(value.id) &&
    typeof value.name === 'string' &&
    typeof value.email === 'string' &&
    typeof value.password === 'string' &&
    isValidRole(value.role) &&
    Array.isArray(value.permissions) &&
    value.permissions.every(isValidPermission) &&
    typeof value.active === 'boolean' &&
    typeof value.createdAt === 'string'
  )
}

export function isAuthUsersState(value: unknown): value is AuthUsersState {
  if (!isRecord(value)) return false
  if (!Array.isArray(value.users)) return false
  if (!value.users.every(isManagedUser)) return false

  const ids = new Set<number>()
  const emails = new Set<string>()
  for (const user of value.users) {
    const normalizedEmail = user.email.trim().toLowerCase()
    if (ids.has(user.id) || emails.has(normalizedEmail)) return false
    ids.add(user.id)
    emails.add(normalizedEmail)
  }
  return true
}

const usersStore = createLocalStorageStore<AuthUsersState>({
  key: AUTH_STORAGE_KEY,
  fallback: createInitialUsersState,
  parse: (value) => (isAuthUsersState(value) ? value : null),
})

export function loadUsersState(): AuthUsersState {
  return usersStore.load()
}

export function saveUsersState(state: AuthUsersState): boolean {
  return usersStore.save(state)
}

export function clearUsersState(): void {
  usersStore.clear()
}
