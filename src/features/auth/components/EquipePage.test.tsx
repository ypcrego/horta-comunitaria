import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { AuthUsersState, User } from '@/shared/types'
import { AUTH_STORAGE_KEY } from '@/shared/constants'
import { EquipePage } from './EquipePage'

const coordinator: User = {
  name: 'Ana Beatriz Costa',
  email: 'coordenador@ufrn.br',
  role: 'coordenador',
}

const volunteer: User = {
  name: 'Carlos Eduardo Lima',
  email: 'voluntario@ufrn.br',
  role: 'voluntario',
}

function storedUsers() {
  const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
  if (!raw) throw new Error('Usuários não encontrados no localStorage')
  return JSON.parse(raw) as AuthUsersState
}

describe('EquipePage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    cleanup()
    window.localStorage.clear()
  })

  it('bloqueia a visualização administrativa para quem não tem users:manage', () => {
    render(<EquipePage user={volunteer} />)

    expect(
      screen.getByText('Você não tem permissão para gerenciar usuários e permissões da horta.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '+ Novo usuário' })).not.toBeInTheDocument()
  })

  it('permite ao coordenador criar usuário, editar permissões e desativar conta', () => {
    render(<EquipePage user={coordinator} />)

    fireEvent.click(screen.getByRole('button', { name: '+ Novo usuário' }))
    fireEvent.change(screen.getByLabelText('Nome completo'), {
      target: { value: 'Mariana Souza' },
    })
    fireEvent.change(screen.getByLabelText('E-mail'), {
      target: { value: 'mariana@ufrn.br' },
    })
    fireEvent.change(screen.getByLabelText('Senha inicial'), {
      target: { value: 'horta123' },
    })
    fireEvent.click(screen.getByLabelText('Criar e editar canteiros'))
    fireEvent.click(screen.getByRole('button', { name: 'Criar usuário' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Usuário "Mariana Souza" criado como Voluntário(a).',
    )

    const marianaCard = screen.getByRole('article', { name: 'Usuário Mariana Souza' })
    expect(within(marianaCard).getByText('4 permissões ativas')).toBeInTheDocument()

    fireEvent.click(
      within(marianaCard).getByRole('button', { name: 'Editar permissões de Mariana Souza' }),
    )
    fireEvent.click(
      within(marianaCard).getByLabelText('Moderar fórum (fixar e remover tópicos/respostas)'),
    )
    fireEvent.click(
      within(marianaCard).getByRole('button', { name: 'Salvar permissões de Mariana Souza' }),
    )

    expect(screen.getByRole('status')).toHaveTextContent('Permissões de Mariana Souza atualizadas.')
    expect(within(marianaCard).getByText('5 permissões ativas')).toBeInTheDocument()

    fireEvent.click(within(marianaCard).getByRole('button', { name: 'Desativar Mariana Souza' }))
    expect(within(marianaCard).getByText('Inativo')).toBeInTheDocument()

    const persisted = storedUsers()
    const mariana = persisted.users.find((u) => u.email === 'mariana@ufrn.br')
    expect(mariana).toMatchObject({
      name: 'Mariana Souza',
      role: 'voluntario',
      active: false,
    })
    expect(mariana?.permissions).toContain('canteiros:manage')
    expect(mariana?.permissions).toContain('forum:moderate')
  })
})
