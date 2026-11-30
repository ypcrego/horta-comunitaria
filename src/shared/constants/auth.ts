import type { Permission, Role } from '../types'

export const AUTH_STORAGE_KEY = 'horta-comunitaria:users:v1'

export const MOCK_USERS: { email: string; password: string; name: string; role: Role }[] = [
  {
    email: 'coordenador@ufrn.br',
    password: 'senha123',
    name: 'Ana Beatriz Costa',
    role: 'coordenador',
  },
  {
    email: 'voluntario@ufrn.br',
    password: 'senha123',
    name: 'Carlos Eduardo Lima',
    role: 'voluntario',
  },
]

export const ROLE_LABELS: Record<Role, string> = {
  coordenador: 'Coordenador(a)',
  voluntario: 'Voluntário(a)',
}

export const PERMISSION_DEFINITIONS: readonly {
  id: Permission
  label: string
  group: string
}[] = [
  {
    id: 'planting:create',
    label: 'Registrar plantio, manejo e colheita',
    group: 'Produção e Canteiros',
  },
  { id: 'canteiros:manage', label: 'Criar e editar canteiros', group: 'Produção e Canteiros' },
  { id: 'production:create', label: 'Cadastrar produção em kg', group: 'Produção e Canteiros' },
  { id: 'inventory:request', label: 'Solicitar retirada de ferramentas', group: 'Estoque' },
  {
    id: 'inventory:manage',
    label: 'Cadastrar ferramentas, aprovar retiradas e registrar devoluções',
    group: 'Estoque',
  },
  { id: 'events:create', label: 'Agendar novos eventos', group: 'Eventos' },
  { id: 'forum:participate', label: 'Publicar tópicos e responder no fórum', group: 'Fórum' },
  {
    id: 'forum:moderate',
    label: 'Moderar fórum (fixar e remover tópicos/respostas)',
    group: 'Fórum',
  },
  { id: 'users:manage', label: 'Gerenciar usuários e permissões', group: 'Equipe' },
]

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  coordenador: [
    'production:create',
    'canteiros:manage',
    'planting:create',
    'inventory:manage',
    'inventory:request',
    'events:create',
    'forum:participate',
    'forum:moderate',
    'users:manage',
  ],
  voluntario: ['planting:create', 'inventory:request', 'forum:participate'],
}
