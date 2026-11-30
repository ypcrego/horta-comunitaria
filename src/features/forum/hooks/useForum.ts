import { useRef, useState } from 'react'
import type { ForumState } from '@/shared/types'
import { LOCAL_STORAGE_SAVE_ERROR } from '@/shared/utils'
import {
  addReply as addReplyToState,
  addTopic as addTopicToState,
  type NewTopicInput,
} from '../lib/forum'
import { loadForumState, saveForumState } from '../lib/forumStorage'

export function useForum() {
  const [state, setState] = useState<ForumState>(loadForumState)
  const stateRef = useRef(state)

  function commit(nextState: ForumState): string | null {
    if (!saveForumState(nextState)) return LOCAL_STORAGE_SAVE_ERROR

    stateRef.current = nextState
    setState(nextState)
    return null
  }

  function createTopic(input: NewTopicInput, author: string): string | null {
    const result = addTopicToState(stateRef.current, input, author)
    if (result.error) return result.error
    return commit(result.state)
  }

  function replyToTopic(
    topicId: number,
    message: string,
    author: string,
    imageDataUrl: string | null = null,
  ): string | null {
    const result = addReplyToState(
      stateRef.current,
      topicId,
      message,
      author,
      undefined,
      imageDataUrl,
    )
    if (result.error) return result.error
    return commit(result.state)
  }

  return {
    topics: state.topics,
    createTopic,
    replyToTopic,
  }
}
