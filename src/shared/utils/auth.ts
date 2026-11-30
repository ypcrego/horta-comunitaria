import type { Permission, Role, User } from '../types'
import { ROLE_LABELS, ROLE_PERMISSIONS } from '../constants'

/** Retorna true quando o usuário possui papel de coordenação. */
export function isCoordinator(user: Pick<User, 'role'>): boolean {
  return user.role === 'coordenador'
}

/** Retorna a lista efetiva de permissões do usuário. */
export function getUserPermissions(
  user: Pick<User, 'role' | 'permissions'>,
): readonly Permission[] {
  return user.permissions ?? ROLE_PERMISSIONS[user.role]
}

/** Verifica se o perfil do usuário tem a permissão solicitada. */
export function hasPermission(
  user: Pick<User, 'role' | 'permissions'>,
  permission: Permission,
): boolean {
  return getUserPermissions(user).includes(permission)
}

/** Retorna o rótulo legível do perfil de acesso. */
export function getRoleLabel(role: Role): string {
  return ROLE_LABELS[role]
}
