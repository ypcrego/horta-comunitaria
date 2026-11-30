import { useEffect, useRef, useState } from 'react'
import type React from 'react'
import { FormField } from '@/shared/components'
import { imageFileToDataUrl, validateImageFile } from '../lib/image'
import { ForumPhoto } from './ForumPhoto'

export function ForumImageField({
  id,
  value,
  onChange,
  onProcessingChange,
  className,
}: {
  id: string
  value: string | null
  onChange: (value: string | null) => void
  onProcessingChange?: (processing: boolean) => void
  className?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!value && inputRef.current) {
      inputRef.current.value = ''
    }
  }, [value])

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const validationError = validateImageFile(file)
    if (validationError) {
      setError(validationError)
      onChange(null)
      event.target.value = ''
      return
    }

    setError(null)
    setLoading(true)
    onProcessingChange?.(true)

    try {
      const dataUrl = await imageFileToDataUrl(file)
      onChange(dataUrl)
    } catch {
      setError('Não foi possível processar a imagem.')
      onChange(null)
    } finally {
      setLoading(false)
      onProcessingChange?.(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function handleRemove() {
    onChange(null)
    setError(null)
  }

  return (
    <FormField htmlFor={id} label="Foto (opcional)" className={className}>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={loading}
        className="block w-full text-sm"
        style={{ color: 'var(--muted-foreground)' }}
      />

      {loading && (
        <p className="text-xs mt-2" role="status">
          Processando imagem…
        </p>
      )}

      {error && (
        <p className="text-xs mt-2" role="alert" style={{ color: 'var(--accent)' }}>
          {error}
        </p>
      )}

      {value && (
        <div className="flex flex-wrap items-end gap-3 mt-3">
          <ForumPhoto src={value} alt="Prévia da foto anexada" />
          <button
            type="button"
            onClick={handleRemove}
            className="text-xs"
            style={{ color: 'var(--muted-foreground)' }}
          >
            Remover foto
          </button>
        </div>
      )}
    </FormField>
  )
}
