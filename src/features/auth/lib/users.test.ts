import { describe, expect, it } from 'vitest'
import {
  authenticateUser,
  createInitialUsersState,
  createUser,
  toggleUserActive,
  updateUserAccess,
} from './users'

describe('gerenciamento de usuários e permissões', () => {
  it('autentica usuários iniciais e bloqueia senha incorreta ou usuário inativo', () => {
    const initial = createInitialUsersState()

    const coord = authenticateUser(initial, 'COORDENADOR@ufrn.br ', 'senha123')
    expect(coord.error).toBeNull()
    expect(coord.user?.role).toBe('coordenador')
    expect(coord.user?.permissions).toContain('users:manage')

    const wrongPass = authenticateUser(initial, 'coordenador@ufrn.br', 'errada')
    expect(wrongPass.user).toBeNull()
    expect(wrongPass.error).toBe('E-mail ou senha incorretos.')

    const deactivated = toggleUserActive(initial, 2, 'coordenador@ufrn.br')
    const inactiveLogin = authenticateUser(deactivated.state, 'voluntario@ufrn.br', 'senha123')
    expect(inactiveLogin.user).toBeNull()
    expect(inactiveLogin.error).toBe('Usuário inativo. Procure a coordenação da horta.')
  })

  it('cria novo usuário com permissões personalizadas e rejeita dados inválidos', () => {
    const initial = createInitialUsersState()

    expect(
      createUser(initial, {
        name: ' ',
        email: 'mariana@ufrn.br',
        password: '123456',
        role: 'voluntario',
      }).error,
    ).toBe('Informe o nome do integrante.')

    expect(
      createUser(initial, {
        name: 'Mariana',
        email: 'voluntario@ufrn.br',
        password: '123456',
        role: 'voluntario',
      }).error,
    ).toBe('Já existe um usuário cadastrado com este e-mail.')

    const created = createUser(initial, {
      name: '  Mariana Souza ',
      email: 'Mariana@UFRN.br',
      password: 'segredo123',
      role: 'voluntario',
      permissions: ['planting:create', 'canteiros:manage'],
    })

    expect(created.error).toBeNull()
    expect(created.state.users).toHaveLength(3)
    expect(created.state.users[2]).toMatchObject({
      id: 3,
      name: 'Mariana Souza',
      email: 'mariana@ufrn.br',
      role: 'voluntario',
      permissions: ['planting:create', 'canteiros:manage'],
      active: true,
    })
  })

  it('atualiza perfil e permissões e impede auto-bloqueio do coordenador', () => {
    const initial = createInitialUsersState()

    const selfLock = updateUserAccess(
      initial,
      1,
      'voluntario',
      ['planting:create'],
      'coordenador@ufrn.br',
    )
    expect(selfLock.error).toBe(
      'Você não pode remover sua própria permissão de gerenciar usuários.',
    )

    const selfDeactivate = toggleUserActive(initial, 1, 'coordenador@ufrn.br')
    expect(selfDeactivate.error).toBe('Você não pode desativar seu próprio usuário.')

    const updated = updateUserAccess(
      initial,
      2,
      'voluntario',
      ['planting:create', 'forum:moderate'],
      'coordenador@ufrn.br',
    )
    expect(updated.error).toBeNull()
    expect(updated.state.users[1].permissions).toEqual(['planting:create', 'forum:moderate'])
  })
})
