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

export interface User {
  name: string
  email: string
  role: Role
}
