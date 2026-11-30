import { describe, expect, it } from 'vitest'
import type { Permission } from '../types'
import { getRoleLabel, getUserPermissions, hasPermission, isCoordinator } from './auth'

describe('permissões de acesso por perfil', () => {
  const coordinator = { role: 'coordenador' as const }
  const volunteer = { role: 'voluntario' as const }

  it('identifica corretamente o perfil de coordenador e rótulos', () => {
    expect(isCoordinator(coordinator)).toBe(true)
    expect(isCoordinator(volunteer)).toBe(false)
    expect(getRoleLabel('coordenador')).toBe('Coordenador(a)')
    expect(getRoleLabel('voluntario')).toBe('Voluntário(a)')
  })

  it('concede ações administrativas apenas ao coordenador por padrão', () => {
    expect(hasPermission(coordinator, 'production:create')).toBe(true)
    expect(hasPermission(coordinator, 'canteiros:manage')).toBe(true)
    expect(hasPermission(coordinator, 'inventory:manage')).toBe(true)
    expect(hasPermission(coordinator, 'events:create')).toBe(true)
    expect(hasPermission(coordinator, 'forum:moderate')).toBe(true)
    expect(hasPermission(coordinator, 'users:manage')).toBe(true)

    expect(hasPermission(volunteer, 'production:create')).toBe(false)
    expect(hasPermission(volunteer, 'canteiros:manage')).toBe(false)
    expect(hasPermission(volunteer, 'inventory:manage')).toBe(false)
    expect(hasPermission(volunteer, 'events:create')).toBe(false)
    expect(hasPermission(volunteer, 'forum:moderate')).toBe(false)
    expect(hasPermission(volunteer, 'users:manage')).toBe(false)
  })

  it('respeita permissões personalizadas quando definidas no usuário', () => {
    const customVolunteer = {
      role: 'voluntario' as const,
      permissions: ['planting:create', 'canteiros:manage'] as Permission[],
    }

    expect(getUserPermissions(customVolunteer)).toEqual(['planting:create', 'canteiros:manage'])
    expect(hasPermission(customVolunteer, 'canteiros:manage')).toBe(true)
    expect(hasPermission(customVolunteer, 'inventory:request')).toBe(false)
  })
})
