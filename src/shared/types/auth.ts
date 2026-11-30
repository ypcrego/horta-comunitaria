export type Role = 'coordenador' | 'voluntario'

export type Permission =
  | 'production:create'
  | 'canteiros:manage'
  | 'planting:create'
  | 'inventory:manage'
  | 'inventory:request'
  | 'events:create'
  | 'forum:participate'
  | 'forum:moderate'
  | 'users:manage'

export interface User {
  name: string
  email: string
  role: Role
  permissions?: Permission[]
}

export interface ManagedUser {
  id: number
  name: string
  email: string
  password: string
  role: Role
  permissions: Permission[]
  active: boolean
  createdAt: string
}

export interface AuthUsersState {
  users: ManagedUser[]
}
