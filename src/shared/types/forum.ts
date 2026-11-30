export type ForumCategory = 'Comunicados' | 'Mutirões' | 'Dúvidas' | 'Plantio e manejo'

export interface ForumReply {
  id: number
  topicId: number
  author: string
  message: string
  imageDataUrl?: string
  createdAt: string
}

export interface ForumTopic {
  id: number
  title: string
  category: ForumCategory
  message: string
  author: string
  imageDataUrl?: string
  createdAt: string
  pinned?: boolean
  replies: ForumReply[]
}

export interface ForumState {
  topics: ForumTopic[]
}
