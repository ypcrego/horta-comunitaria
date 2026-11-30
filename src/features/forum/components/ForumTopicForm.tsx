import { useState } from 'react'
import type React from 'react'
import type { ForumCategory } from '@/shared/types'
import { FORUM_CATEGORIES } from '@/shared/constants'
import {
  Card,
  FeedbackBanner,
  FormField,
  SelectInput,
  TextInput,
  TextareaInput,
} from '@/shared/components'
import type { NewTopicInput } from '../lib/forum'
import { ForumImageField } from './ForumImageField'

export function ForumTopicForm({
  userName,
  onSubmit,
  onCancel,
}: {
  userName: string
  onSubmit: (input: NewTopicInput) => string | null
  onCancel: () => void
}) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<ForumCategory>(FORUM_CATEGORIES[0])
  const [message, setMessage] = useState('')
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null)
  const [imageProcessing, setImageProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (imageProcessing) return
    const errorMessage = onSubmit({ title, category, message, imageDataUrl })
    if (errorMessage) setError(errorMessage)
  }

  return (
    <Card aria-label="Novo tópico" className="mb-6 p-5">
      <h3 className="text-base mb-1" style={{ fontFamily: 'Fraunces, serif' }}>
        Novo tópico
      </h3>
      <p className="text-xs mb-4" style={{ color: 'var(--muted-foreground)' }}>
        Abra uma discussão para centralizar comunicados, mutirões e dúvidas da equipe.
      </p>

      {error && (
        <FeedbackBanner type="error" className="mb-4">
          {error}
        </FeedbackBanner>
      )}

      <form onSubmit={handleSubmit}>
        <FormField htmlFor="forum-title" label="Título">
          <TextInput
            id="forum-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
            placeholder="ex: Mutirão de plantio no sábado"
          />
        </FormField>

        <FormField htmlFor="forum-category" label="Categoria" className="mt-4">
          <SelectInput
            id="forum-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ForumCategory)}
          >
            {FORUM_CATEGORIES.map((forumCategory) => (
              <option key={forumCategory} value={forumCategory}>
                {forumCategory}
              </option>
            ))}
          </SelectInput>
        </FormField>

        <FormField htmlFor="forum-message" label="Mensagem" className="mt-4">
          <TextareaInput
            id="forum-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            placeholder="Descreva o assunto e as informações importantes para a equipe…"
            className="resize-y"
          />
        </FormField>

        <ForumImageField
          id="forum-topic-image"
          value={imageDataUrl}
          onChange={setImageDataUrl}
          onProcessingChange={setImageProcessing}
          className="mt-4"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
          <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
            Publicando como <strong style={{ color: 'var(--foreground)' }}>{userName}</strong>
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 text-sm"
              style={{ color: 'var(--muted-foreground)' }}
            >
              Cancelar
            </button>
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
              Publicar tópico
            </button>
          </div>
        </div>
      </form>
    </Card>
  )
}
