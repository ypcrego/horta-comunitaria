import type { Permission, Role } from '../types'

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
  ],
  voluntario: ['planting:create', 'inventory:request', 'forum:participate'],
}
