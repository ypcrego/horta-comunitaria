import type { ForumReply, ForumState, ForumTopic } from '@/shared/types'
import { FORUM_STORAGE_KEY } from '@/shared/constants'
import { createLocalStorageStore, isFiniteNumber, isRecord } from '@/shared/utils'
import { createInitialForumState, isForumCategory } from './forum'

function isForumReply(value: unknown): value is ForumReply {
  if (!isRecord(value)) return false
  return (
    isFiniteNumber(value.id) &&
    isFiniteNumber(value.topicId) &&
    typeof value.author === 'string' &&
    typeof value.message === 'string' &&
    (value.imageDataUrl === undefined || typeof value.imageDataUrl === 'string') &&
    typeof value.createdAt === 'string'
  )
}

function isForumTopic(value: unknown): value is ForumTopic {
  if (!isRecord(value)) return false
  return (
    isFiniteNumber(value.id) &&
    typeof value.title === 'string' &&
    isForumCategory(value.category) &&
    typeof value.message === 'string' &&
    typeof value.author === 'string' &&
    (value.imageDataUrl === undefined || typeof value.imageDataUrl === 'string') &&
    typeof value.createdAt === 'string' &&
    Array.isArray(value.replies) &&
    value.replies.every(isForumReply)
  )
}

function hasValidForumIntegrity(state: ForumState): boolean {
  const topicIds = new Set<number>()
  const replyIds = new Set<number>()

  for (const topic of state.topics) {
    if (topicIds.has(topic.id)) return false
    topicIds.add(topic.id)

    for (const reply of topic.replies) {
      if (replyIds.has(reply.id) || reply.topicId !== topic.id) return false
      replyIds.add(reply.id)
    }
  }

  return true
}

export function isForumState(value: unknown): value is ForumState {
  if (!isRecord(value)) return false
  if (!Array.isArray(value.topics)) return false
  if (!value.topics.every(isForumTopic)) return false

  return hasValidForumIntegrity({ topics: value.topics })
}

const forumStore = createLocalStorageStore<ForumState>({
  key: FORUM_STORAGE_KEY,
  fallback: createInitialForumState,
  parse: (value) => (isForumState(value) ? value : null),
})

export function loadForumState(): ForumState {
  return forumStore.load()
}

export function saveForumState(state: ForumState): boolean {
  return forumStore.save(state)
}

export function clearForumState(): void {
  forumStore.clear()
}
