import { useRef, useState } from 'react'
import type { AuthUsersState, Permission, Role } from '@/shared/types'
import { LOCAL_STORAGE_SAVE_ERROR } from '@/shared/utils'
import {
  createUser as createUserInState,
  toggleUserActive as toggleUserActiveInState,
  updateUserAccess as updateUserAccessInState,
  type NewUserInput,
} from '../lib/users'
import { loadUsersState, saveUsersState } from '../lib/usersStorage'

export function useAuthUsers() {
  const [state, setState] = useState<AuthUsersState>(loadUsersState)
  const stateRef = useRef(state)

  function commit(nextState: AuthUsersState): string | null {
    if (!saveUsersState(nextState)) return LOCAL_STORAGE_SAVE_ERROR

    stateRef.current = nextState
    setState(nextState)
    return null
  }

  function addUser(input: NewUserInput): string | null {
    const result = createUserInState(stateRef.current, input)
    if (result.error) return result.error
    return commit(result.state)
  }

  function updateAccess(
    userId: number,
    role: Role,
    permissions: readonly Permission[],
    actorEmail?: string,
  ): string | null {
    const result = updateUserAccessInState(stateRef.current, userId, role, permissions, actorEmail)
    if (result.error) return result.error
    return commit(result.state)
  }

  function toggleActive(userId: number, actorEmail?: string): string | null {
    const result = toggleUserActiveInState(stateRef.current, userId, actorEmail)
    if (result.error) return result.error
    return commit(result.state)
  }

  return {
    users: state.users,
    addUser,
    updateAccess,
    toggleActive,
  }
}
