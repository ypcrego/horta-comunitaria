import { useState } from 'react'
import type React from 'react'
import type { ManagedUser, Permission, Role, User } from '@/shared/types'
import { PERMISSION_DEFINITIONS, ROLE_LABELS, ROLE_PERMISSIONS } from '@/shared/constants'
import { formatDateTime, getRoleLabel, hasPermission } from '@/shared/utils'
import {
  Badge,
  Card,
  FeedbackBanner,
  FormField,
  SelectInput,
  StatCard,
  TextInput,
} from '@/shared/components'
import { useAuthUsers } from '../hooks/useAuthUsers'
import { toSessionUser } from '../lib/users'

type Feedback = {
  type: 'success' | 'error'
  message: string
}

const PERMISSION_GROUPS = [...new Set(PERMISSION_DEFINITIONS.map((item) => item.group))]

function PermissionSelector({
  idPrefix,
  selected,
  onToggle,
}: {
  idPrefix: string
  selected: readonly Permission[]
  onToggle: (permission: Permission) => void
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {PERMISSION_GROUPS.map((group) => (
        <fieldset
          key={group}
          className="p-3"
          style={{
            background: 'var(--background)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
          }}
        >
          <legend
            className="px-1 text-xs uppercase tracking-widest font-medium"
            style={{ color: 'var(--muted-foreground)' }}
          >
            {group}
          </legend>
          <div className="space-y-2 mt-1">
            {PERMISSION_DEFINITIONS.filter((item) => item.group === group).map((item) => {
              const checked = selected.includes(item.id)
              const inputId = `${idPrefix}-${item.id}`
              return (
                <label
                  key={item.id}
                  htmlFor={inputId}
                  className="flex items-start gap-2.5 text-sm cursor-pointer"
                >
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle(item.id)}
                    className="mt-1"
                  />
                  <span>{item.label}</span>
                </label>
              )
            })}
          </div>
        </fieldset>
      ))}
    </div>
  )
}

function togglePermissionInList(
  current: readonly Permission[],
  permission: Permission,
): Permission[] {
  return current.includes(permission)
    ? current.filter((item) => item !== permission)
    : [...current, permission]
}

export function EquipePage({
  user,
  onCurrentUserUpdated,
}: {
  user: User
  onCurrentUserUpdated?: (updated: User) => void
}) {
  const { users, addUser, updateAccess, toggleActive } = useAuthUsers()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('voluntario')
  const [newPermissions, setNewPermissions] = useState<Permission[]>([
    ...ROLE_PERMISSIONS.voluntario,
  ])

  const [editingUserId, setEditingUserId] = useState<number | null>(null)
  const [editRole, setEditRole] = useState<Role>('voluntario')
  const [editPermissions, setEditPermissions] = useState<Permission[]>([])
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const canManageUsers = hasPermission(user, 'users:manage')

  if (!canManageUsers) {
    return (
      <div>
        <h2 className="text-3xl mb-2" style={{ fontFamily: 'Fraunces, serif' }}>
          Equipe e Permissões
        </h2>
        <FeedbackBanner type="warning">
          Você não tem permissão para gerenciar usuários e permissões da horta.
        </FeedbackBanner>
      </div>
    )
  }

  const coordinatorsCount = users.filter((member) => member.role === 'coordenador').length
  const volunteersCount = users.filter((member) => member.role === 'voluntario').length
  const activeCount = users.filter((member) => member.active).length

  const stats = [
    { label: 'Membros cadastrados', value: String(users.length), sub: 'na horta comunitária' },
    { label: 'Coordenadores', value: String(coordinatorsCount), sub: 'gestão administrativa' },
    { label: 'Voluntários', value: String(volunteersCount), sub: 'equipe de campo' },
    { label: 'Contas ativas', value: String(activeCount), sub: 'com acesso liberado' },
  ]

  function handleRoleChangeOnCreate(nextRole: Role) {
    setRole(nextRole)
    setNewPermissions([...ROLE_PERMISSIONS[nextRole]])
  }

  function openCreateForm() {
    setEditingUserId(null)
    setFeedback(null)
    setShowCreateForm((current) => !current)
  }

  function handleCreateUser(e: React.FormEvent) {
    e.preventDefault()
    if (!canManageUsers) return

    const error = addUser({
      name,
      email,
      password,
      role,
      permissions: newPermissions,
    })
    if (error) {
      setFeedback({ type: 'error', message: error })
      return
    }

    setFeedback({
      type: 'success',
      message: `Usuário "${name.trim()}" criado como ${getRoleLabel(role)}.`,
    })
    setName('')
    setEmail('')
    setPassword('')
    setRole('voluntario')
    setNewPermissions([...ROLE_PERMISSIONS.voluntario])
    setShowCreateForm(false)
  }

  function startEditing(member: ManagedUser) {
    setShowCreateForm(false)
    setFeedback(null)
    setEditingUserId(member.id)
    setEditRole(member.role)
    setEditPermissions([...member.permissions])
  }

  function handleEditRoleChange(nextRole: Role) {
    setEditRole(nextRole)
    setEditPermissions([...ROLE_PERMISSIONS[nextRole]])
  }

  function handleSaveAccess(member: ManagedUser) {
    if (!canManageUsers) return

    const error = updateAccess(member.id, editRole, editPermissions, user.email)
    if (error) {
      setFeedback({ type: 'error', message: error })
      return
    }

    if (member.email.toLowerCase() === user.email.toLowerCase() && onCurrentUserUpdated) {
      onCurrentUserUpdated(
        toSessionUser({ ...member, role: editRole, permissions: [...editPermissions] }),
      )
    }

    setFeedback({
      type: 'success',
      message: `Permissões de ${member.name} atualizadas.`,
    })
    setEditingUserId(null)
  }

  function handleToggleActive(member: ManagedUser) {
    if (!canManageUsers) return

    const error = toggleActive(member.id, user.email)
    if (error) {
      setFeedback({ type: 'error', message: error })
      return
    }

    setFeedback({
      type: 'success',
      message: member.active
        ? `Acesso de ${member.name} desativado.`
        : `Acesso de ${member.name} reativado.`,
    })
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl mb-1" style={{ fontFamily: 'Fraunces, serif' }}>
            Equipe e Permissões
          </h2>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            Cadastre integrantes da horta e defina exatamente o que cada pessoa pode acessar.
          </p>
        </div>
        <button
          onClick={openCreateForm}
          className="px-4 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
          style={{
            background: 'var(--primary)',
            color: 'var(--primary-foreground)',
            borderRadius: 'var(--radius)',
          }}
        >
          + Novo usuário
        </button>
      </div>

      {feedback && (
        <FeedbackBanner type={feedback.type} className="mb-5">
          {feedback.message}
        </FeedbackBanner>
      )}

      {showCreateForm && (
        <Card className="mb-6 p-5">
          <h3 className="text-base mb-4" style={{ fontFamily: 'Fraunces, serif' }}>
            Cadastrar integrante da horta
          </h3>
          <form onSubmit={handleCreateUser} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField htmlFor="user-name" label="Nome completo">
                <TextInput
                  id="user-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="ex: Mariana Souza"
                />
              </FormField>
              <FormField htmlFor="user-email" label="E-mail">
                <TextInput
                  id="user-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="ex: mariana@ufrn.br"
                />
              </FormField>
              <FormField htmlFor="user-password" label="Senha inicial">
                <TextInput
                  id="user-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Mínimo de 6 caracteres"
                />
              </FormField>
              <FormField htmlFor="user-role" label="Perfil">
                <SelectInput
                  id="user-role"
                  value={role}
                  onChange={(e) => handleRoleChangeOnCreate(e.target.value as Role)}
                >
                  <option value="voluntario">{ROLE_LABELS.voluntario}</option>
                  <option value="coordenador">{ROLE_LABELS.coordenador}</option>
                </SelectInput>
              </FormField>
            </div>

            <div>
              <p
                className="text-xs uppercase tracking-widest mb-2"
                style={{ color: 'var(--muted-foreground)' }}
              >
                Permissões personalizadas
              </p>
              <PermissionSelector
                idPrefix="new-user-perm"
                selected={newPermissions}
                onToggle={(perm) => setNewPermissions((prev) => togglePermissionInList(prev, perm))}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2.5 text-sm"
                style={{ color: 'var(--muted-foreground)' }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 text-sm font-medium"
                style={{
                  background: 'var(--primary)',
                  color: 'var(--primary-foreground)',
                  borderRadius: 'var(--radius)',
                }}
              >
                Criar usuário
              </button>
            </div>
          </form>
        </Card>
      )}

      <div
        className="grid gap-4 mb-8"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}
      >
        {stats.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} sub={stat.sub} />
        ))}
      </div>

      <div className="space-y-4">
        {users.map((member) => {
          const isEditing = editingUserId === member.id
          const isCurrentUser = member.email.toLowerCase() === user.email.toLowerCase()

          return (
            <Card
              as="article"
              key={member.id}
              aria-label={`Usuário ${member.name}`}
              className="p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="text-base font-medium" style={{ fontFamily: 'Fraunces, serif' }}>
                      {member.name}
                    </h3>
                    <Badge tone={member.role === 'coordenador' ? 'info' : 'neutral'}>
                      {getRoleLabel(member.role)}
                    </Badge>
                    <Badge tone={member.active ? 'success' : 'error'}>
                      {member.active ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </div>
                  <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                    {member.email} · cadastrado em {formatDateTime(member.createdAt)}
                  </p>
                  <p className="text-xs mt-2" style={{ color: 'var(--muted-foreground)' }}>
                    {member.permissions.length}{' '}
                    {member.permissions.length === 1 ? 'permissão ativa' : 'permissões ativas'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => (isEditing ? setEditingUserId(null) : startEditing(member))}
                    aria-label={`Editar permissões de ${member.name}`}
                    className="px-3 py-1.5 text-xs font-medium"
                    style={{
                      background: 'var(--secondary)',
                      color: 'var(--secondary-foreground)',
                      borderRadius: 'var(--radius)',
                    }}
                  >
                    {isEditing ? 'Fechar edição' : 'Editar permissões'}
                  </button>
                  {!isCurrentUser && (
                    <button
                      onClick={() => handleToggleActive(member)}
                      aria-label={`${member.active ? 'Desativar' : 'Reativar'} ${member.name}`}
                      className="px-3 py-1.5 text-xs font-medium"
                      style={{
                        background: 'var(--muted)',
                        color: member.active ? 'var(--accent)' : 'var(--primary)',
                        borderRadius: 'var(--radius)',
                      }}
                    >
                      {member.active ? 'Desativar' : 'Reativar'}
                    </button>
                  )}
                </div>
              </div>

              {isEditing && (
                <div
                  className="mt-5 pt-4 space-y-4"
                  style={{ borderTop: '1px solid var(--border)' }}
                >
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <FormField
                      htmlFor={`edit-role-${member.id}`}
                      label="Perfil"
                      className="min-w-48"
                    >
                      <SelectInput
                        id={`edit-role-${member.id}`}
                        value={editRole}
                        onChange={(e) => handleEditRoleChange(e.target.value as Role)}
                      >
                        <option value="voluntario">{ROLE_LABELS.voluntario}</option>
                        <option value="coordenador">{ROLE_LABELS.coordenador}</option>
                      </SelectInput>
                    </FormField>
                    <button
                      type="button"
                      onClick={() => setEditPermissions([...ROLE_PERMISSIONS[editRole]])}
                      className="text-xs font-medium"
                      style={{ color: 'var(--primary)' }}
                    >
                      Restaurar padrão do perfil
                    </button>
                  </div>

                  <PermissionSelector
                    idPrefix={`edit-user-${member.id}-perm`}
                    selected={editPermissions}
                    onToggle={(perm) =>
                      setEditPermissions((prev) => togglePermissionInList(prev, perm))
                    }
                  />

                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setEditingUserId(null)}
                      className="px-4 py-2 text-sm"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveAccess(member)}
                      aria-label={`Salvar permissões de ${member.name}`}
                      className="px-4 py-2 text-sm font-medium"
                      style={{
                        background: 'var(--primary)',
                        color: 'var(--primary-foreground)',
                        borderRadius: 'var(--radius)',
                      }}
                    >
                      Salvar permissões
                    </button>
                  </div>
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
