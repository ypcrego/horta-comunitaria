import type { ForumTopic } from '@/shared/types'
import { formatDateTime } from '@/shared/utils'
import { Badge, Card } from '@/shared/components'
import { getTopicLastActivity } from '../lib/forum'
import { ForumCategoryBadge } from './ForumCategoryBadge'
import { ForumPhoto } from './ForumPhoto'

export function ForumTopicCard({
  topic,
  onOpen,
  onTogglePin,
  onDelete,
}: {
  topic: ForumTopic
  onOpen: (topicId: number) => void
  onTogglePin?: (topicId: number) => void
  onDelete?: (topicId: number) => void
}) {
  return (
    <Card as="article" aria-label={`Tópico: ${topic.title}`} className="p-5">
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <ForumCategoryBadge category={topic.category} />
        {topic.pinned && <Badge tone="info">Fixado</Badge>}
        <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
          {topic.replies.length} {topic.replies.length === 1 ? 'resposta' : 'respostas'}
        </span>
      </div>

      <button
        id={`forum-topic-title-${topic.id}`}
        onClick={() => onOpen(topic.id)}
        className="text-left text-base font-medium"
        style={{ fontFamily: 'Fraunces, serif' }}
      >
        {topic.title}
      </button>

      <p
        className="text-sm mt-2 line-clamp-2 whitespace-pre-line"
        style={{ color: 'var(--muted-foreground)' }}
      >
        {topic.message}
      </p>

      {topic.imageDataUrl && (
        <ForumPhoto
          src={topic.imageDataUrl}
          alt={`Foto do tópico ${topic.title}`}
          className="mt-3"
        />
      )}

      <div
        className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs"
        style={{ color: 'var(--muted-foreground)' }}
      >
        <span>por {topic.author}</span>
        <span>{formatDateTime(topic.createdAt)}</span>
        <span>Última atividade: {formatDateTime(getTopicLastActivity(topic))}</span>
      </div>

      <div className="flex flex-wrap items-center gap-4 mt-3">
        <button
          onClick={() => onOpen(topic.id)}
          aria-label={`Abrir tópico ${topic.title}`}
          className="text-xs font-medium"
          style={{ color: 'var(--primary)' }}
        >
          Abrir tópico →
        </button>
        {onTogglePin && (
          <button
            onClick={() => onTogglePin(topic.id)}
            aria-label={`${topic.pinned ? 'Desafixar' : 'Fixar'} tópico ${topic.title}`}
            className="text-xs font-medium"
            style={{ color: 'var(--muted-foreground)' }}
          >
            {topic.pinned ? 'Desafixar tópico' : 'Fixar tópico'}
          </button>
        )}
        {onDelete && (
          <button
            onClick={() => onDelete(topic.id)}
            aria-label={`Remover tópico ${topic.title}`}
            className="text-xs font-medium"
            style={{ color: 'var(--accent)' }}
          >
            Remover tópico
          </button>
        )}
      </div>
    </Card>
  )
}
