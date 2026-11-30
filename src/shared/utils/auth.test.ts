import { describe, expect, it } from 'vitest'
import { getRoleLabel, hasPermission, isCoordinator } from './auth'

describe('permissões de acesso por perfil', () => {
  const coordinator = { role: 'coordenador' as const }
  const volunteer = { role: 'voluntario' as const }

  it('identifica corretamente o perfil de coordenador e rótulos', () => {
    expect(isCoordinator(coordinator)).toBe(true)
    expect(isCoordinator(volunteer)).toBe(false)
    expect(getRoleLabel('coordenador')).toBe('Coordenador(a)')
    expect(getRoleLabel('voluntario')).toBe('Voluntário(a)')
  })

  it('concede ações administrativas apenas ao coordenador', () => {
    expect(hasPermission(coordinator, 'production:create')).toBe(true)
    expect(hasPermission(coordinator, 'canteiros:manage')).toBe(true)
    expect(hasPermission(coordinator, 'inventory:manage')).toBe(true)
    expect(hasPermission(coordinator, 'events:create')).toBe(true)
    expect(hasPermission(coordinator, 'forum:moderate')).toBe(true)

    expect(hasPermission(volunteer, 'production:create')).toBe(false)
    expect(hasPermission(volunteer, 'canteiros:manage')).toBe(false)
    expect(hasPermission(volunteer, 'inventory:manage')).toBe(false)
    expect(hasPermission(volunteer, 'events:create')).toBe(false)
    expect(hasPermission(volunteer, 'forum:moderate')).toBe(false)
  })

  it('permite ações operacionais de voluntário para ambos os perfis', () => {
    for (const user of [coordinator, volunteer]) {
      expect(hasPermission(user, 'planting:create')).toBe(true)
      expect(hasPermission(user, 'inventory:request')).toBe(true)
      expect(hasPermission(user, 'forum:participate')).toBe(true)
    }
  })
})
