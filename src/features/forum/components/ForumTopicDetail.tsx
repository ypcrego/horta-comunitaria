import { useEffect, useRef, useState } from 'react'
import type React from 'react'
import type { ForumTopic, User } from '@/shared/types'
import { formatDateTime } from '@/shared/utils'
import { Badge, Card, FeedbackBanner, FormField, TextareaInput } from '@/shared/components'
import { ForumCategoryBadge } from './ForumCategoryBadge'
import { ForumImageField } from './ForumImageField'
import { ForumPhoto } from './ForumPhoto'

type Feedback = {
  type: 'success' | 'error'
  message: string
}

export function ForumTopicDetail({
  topic,
  user,
  onBack,
  onReply,
  onTogglePin,
  onDeleteTopic,
  onDeleteReply,
}: {
  topic: ForumTopic
  user: User
  onBack: () => void
  onReply: (message: string, imageDataUrl?: string | null) => string | null
  onTogglePin?: (topicId: number) => void
  onDeleteTopic?: (topicId: number) => void
  onDeleteReply?: (topicId: number, replyId: number) => string | null
}) {
  const [reply, setReply] = useState('')
  const [replyImageDataUrl, setReplyImageDataUrl] = useState<string | null>(null)
  const [imageProcessing, setImageProcessing] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const replies = [...topic.replies].sort((first, second) =>
    first.createdAt.localeCompare(second.createdAt),
  )

  useEffect(() => {
    titleRef.current?.focus()
  }, [topic.id])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (imageProcessing) return
    const error = onReply(reply, replyImageDataUrl)
    if (error) {
      setFeedback({ type: 'error', message: error })
      return
    }

    setReply('')
    setReplyImageDataUrl(null)
    setFeedback({ type: 'success', message: 'Resposta publicada no tópico.' })
  }

  function handleDeleteReply(replyId: number) {
    if (!onDeleteReply) return
    const error = onDeleteReply(topic.id, replyId)
    if (error) {
      setFeedback({ type: 'error', message: error })
      return
    }
    setFeedback({ type: 'success', message: 'Resposta removida pelo coordenador.' })
  }

  return (
    <section aria-label={`Tópico ${topic.title}`}>
      <button
        onClick={onBack}
        className="text-sm mb-4 transition-opacity hover:opacity-80"
        style={{ color: 'var(--primary)' }}
      >
        ← Voltar ao fórum
      </button>

      <Card as="article" className="p-5 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex flex-wrap items-center gap-2">
            <ForumCategoryBadge category={topic.category} />
            {topic.pinned && <Badge tone="info">Fixado</Badge>}
            <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
              {topic.replies.length} {topic.replies.length === 1 ? 'resposta' : 'respostas'}
            </span>
          </div>
          {(onTogglePin || onDeleteTopic) && (
            <div className="flex flex-wrap items-center gap-3">
              {onTogglePin && (
                <button
                  onClick={() => onTogglePin(topic.id)}
                  aria-label={`${topic.pinned ? 'Desafixar' : 'Fixar'} tópico ${topic.title}`}
                  className="text-xs font-medium"
                  style={{ color: 'var(--primary)' }}
                >
                  {topic.pinned ? 'Desafixar tópico' : 'Fixar tópico'}
                </button>
              )}
              {onDeleteTopic && (
                <button
                  onClick={() => onDeleteTopic(topic.id)}
                  aria-label={`Remover tópico ${topic.title}`}
                  className="text-xs font-medium"
                  style={{ color: 'var(--accent)' }}
                >
                  Remover tópico
                </button>
              )}
            </div>
          )}
        </div>
        <h3
          ref={titleRef}
          tabIndex={-1}
          className="text-xl mb-2 outline-none"
          style={{ fontFamily: 'Fraunces, serif' }}
        >
          {topic.title}
        </h3>
        <p className="text-sm whitespace-pre-line mb-4">{topic.message}</p>
        {topic.imageDataUrl && (
          <ForumPhoto
            src={topic.imageDataUrl}
            alt={`Foto do tópico ${topic.title}`}
            variant="full"
            className="mb-4"
          />
        )}
        <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
          Criado por <strong style={{ color: 'var(--foreground)' }}>{topic.author}</strong> em{' '}
          {formatDateTime(topic.createdAt)}
        </p>
      </Card>

      <Card className="p-5">
        <h4 className="text-base mb-4" style={{ fontFamily: 'Fraunces, serif' }}>
          Linha do tempo de respostas
        </h4>

        {replies.length === 0 ? (
          <p className="text-sm mb-4" style={{ color: 'var(--muted-foreground)' }}>
            Nenhuma resposta ainda. Seja a primeira pessoa a comentar.
          </p>
        ) : (
          <ol className="space-y-4 mb-5">
            {replies.map((replyItem) => (
              <li
                key={replyItem.id}
                className="pl-4"
                style={{ borderLeft: '2px solid var(--border)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <strong className="text-sm">{replyItem.author}</strong>
                  <div className="flex items-center gap-3">
                    <time
                      dateTime={replyItem.createdAt}
                      className="text-xs"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      {formatDateTime(replyItem.createdAt)}
                    </time>
                    {onDeleteReply && (
                      <button
                        onClick={() => handleDeleteReply(replyItem.id)}
                        aria-label={`Remover resposta de ${replyItem.author}`}
                        className="text-xs font-medium"
                        style={{ color: 'var(--accent)' }}
                      >
                        Remover resposta
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm whitespace-pre-line">{replyItem.message}</p>
                {replyItem.imageDataUrl && (
                  <ForumPhoto
                    src={replyItem.imageDataUrl}
                    alt={`Foto da resposta de ${replyItem.author}`}
                    className="mt-2"
                  />
                )}
              </li>
            ))}
          </ol>
        )}

        {feedback && (
          <FeedbackBanner type={feedback.type} className="mb-4">
            {feedback.message}
          </FeedbackBanner>
        )}

        <form onSubmit={handleSubmit}>
          <FormField htmlFor="forum-reply" label="Resposta">
            <TextareaInput
              id="forum-reply"
              rows={3}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              required
              placeholder="Escreva sua resposta para a equipe…"
              className="resize-y"
            />
          </FormField>
          <ForumImageField
            id="forum-reply-image"
            value={replyImageDataUrl}
            onChange={setReplyImageDataUrl}
            onProcessingChange={setImageProcessing}
            className="mt-3"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
              Respondendo como <strong style={{ color: 'var(--foreground)' }}>{user.name}</strong>
            </p>
            <button
              type="submit"
              disabled={imageProcessing}
              className="px-4 py-2.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                background: 'var(--primary)',
                color: 'var(--primary-foreground)',
                borderRadius: 'var(--radius)',
              }}
            >
              Enviar resposta
            </button>
          </div>
        </form>
      </Card>
    </section>
  )
}
