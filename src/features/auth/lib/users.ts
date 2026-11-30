import type { AuthUsersState, ManagedUser, Permission, Role, User } from '@/shared/types'
import { MOCK_USERS, PERMISSION_DEFINITIONS, ROLE_PERMISSIONS } from '@/shared/constants'
import { nextId } from '@/shared/utils'

export interface UsersOperationResult {
  state: AuthUsersState
  error: string | null
}

export interface NewUserInput {
  name: string
  email: string
  password: string
  role: Role
  permissions?: Permission[]
}

const VALID_PERMISSIONS = new Set<Permission>(PERMISSION_DEFINITIONS.map((item) => item.id))

export function isValidRole(value: unknown): value is Role {
  return value === 'coordenador' || value === 'voluntario'
}

export function isValidPermission(value: unknown): value is Permission {
  return typeof value === 'string' && VALID_PERMISSIONS.has(value as Permission)
}

export function normalizePermissions(permissions: readonly Permission[]): Permission[] {
  const unique = new Set<Permission>()
  for (const permission of permissions) {
    if (isValidPermission(permission)) {
      unique.add(permission)
    }
  }
  return [...unique]
}

export function createInitialUsersState(): AuthUsersState {
  return {
    users: MOCK_USERS.map((mockUser, index) => ({
      id: index + 1,
      name: mockUser.name,
      email: mockUser.email,
      password: mockUser.password,
      role: mockUser.role,
      permissions: [...ROLE_PERMISSIONS[mockUser.role]],
      active: true,
      createdAt: '2026-10-14T12:00:00.000Z',
    })),
  }
}

export function toSessionUser(managed: ManagedUser): User {
  return {
    name: managed.name,
    email: managed.email,
    role: managed.role,
    permissions: [...managed.permissions],
  }
}

export function authenticateUser(
  state: AuthUsersState,
  email: string,
  password: string,
): { user: User | null; error: string | null } {
  const normalizedEmail = email.trim().toLowerCase()
  const match = state.users.find(
    (candidate) =>
      candidate.email.trim().toLowerCase() === normalizedEmail && candidate.password === password,
  )

  if (!match) {
    return { user: null, error: 'E-mail ou senha incorretos.' }
  }
  if (!match.active) {
    return { user: null, error: 'Usuário inativo. Procure a coordenação da horta.' }
  }

  return { user: toSessionUser(match), error: null }
}

export function createUser(
  state: AuthUsersState,
  input: NewUserInput,
  createdAt: string = new Date().toISOString(),
): UsersOperationResult {
  const name = input.name.trim()
  if (!name) {
    return { state, error: 'Informe o nome do integrante.' }
  }

  const email = input.email.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { state, error: 'Informe um e-mail válido.' }
  }

  const alreadyExists = state.users.some(
    (candidate) => candidate.email.trim().toLowerCase() === email,
  )
  if (alreadyExists) {
    return { state, error: 'Já existe um usuário cadastrado com este e-mail.' }
  }

  if (input.password.length < 6) {
    return { state, error: 'A senha deve ter pelo menos 6 caracteres.' }
  }

  if (!isValidRole(input.role)) {
    return { state, error: 'Selecione um perfil válido.' }
  }

  const permissions = normalizePermissions(input.permissions ?? ROLE_PERMISSIONS[input.role])
  const newUser: ManagedUser = {
    id: nextId(state.users),
    name,
    email,
    password: input.password,
    role: input.role,
    permissions,
    active: true,
    createdAt,
  }

  return {
    error: null,
    state: {
      users: [...state.users, newUser],
    },
  }
}

export function updateUserAccess(
  state: AuthUsersState,
  userId: number,
  role: Role,
  permissions: readonly Permission[],
  actorEmail?: string,
): UsersOperationResult {
  const target = state.users.find((candidate) => candidate.id === userId)
  if (!target) {
    return { state, error: 'Usuário não encontrado.' }
  }
  if (!isValidRole(role)) {
    return { state, error: 'Selecione um perfil válido.' }
  }

  const normalizedPermissions = normalizePermissions(permissions)
  const isSelf =
    Boolean(actorEmail) && target.email.toLowerCase() === actorEmail?.trim().toLowerCase()
  if (isSelf && !normalizedPermissions.includes('users:manage')) {
    return {
      state,
      error: 'Você não pode remover sua própria permissão de gerenciar usuários.',
    }
  }

  return {
    error: null,
    state: {
      users: state.users.map((candidate) =>
        candidate.id === userId
          ? { ...candidate, role, permissions: normalizedPermissions }
          : candidate,
      ),
    },
  }
}

export function toggleUserActive(
  state: AuthUsersState,
  userId: number,
  actorEmail?: string,
): UsersOperationResult {
  const target = state.users.find((candidate) => candidate.id === userId)
  if (!target) {
    return { state, error: 'Usuário não encontrado.' }
  }

  const isSelf =
    Boolean(actorEmail) && target.email.toLowerCase() === actorEmail?.trim().toLowerCase()
  if (isSelf && target.active) {
    return { state, error: 'Você não pode desativar seu próprio usuário.' }
  }

  return {
    error: null,
    state: {
      users: state.users.map((candidate) =>
        candidate.id === userId ? { ...candidate, active: !candidate.active } : candidate,
      ),
    },
  }
}
