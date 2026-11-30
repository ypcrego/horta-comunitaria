import { useEffect, useRef, useState } from 'react'

export function ForumPhoto({
  src,
  alt,
  variant = 'thumbnail',
  className = '',
}: {
  src: string
  alt: string
  variant?: 'thumbnail' | 'full'
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        return
      }
      if (event.key === 'Tab') {
        event.preventDefault()
        closeButtonRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus()
    }
  }, [open])

  const imageStyle =
    variant === 'full'
      ? { width: '100%', maxHeight: 320, objectFit: 'cover' as const }
      : { width: 120, height: 80, objectFit: 'cover' as const }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Ampliar foto: ${alt}`}
        className="block overflow-hidden"
        style={{
          padding: 0,
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          background: 'var(--muted)',
          cursor: 'zoom-in',
        }}
      >
        <img src={src} alt={alt} style={imageStyle} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visualização da imagem"
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            background: 'rgba(0, 0, 0, 0.86)',
          }}
        >
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Fechar visualização"
            style={{
              position: 'absolute',
              top: 16,
              right: 16,
              width: 36,
              height: 36,
              border: '1px solid rgba(255, 255, 255, 0.5)',
              borderRadius: 18,
              background: 'rgba(0, 0, 0, 0.35)',
              color: '#fff',
              fontSize: 22,
              lineHeight: 1,
              cursor: 'pointer',
            }}
          >
            ×
          </button>
          <img
            src={src}
            alt={alt}
            onClick={(event) => event.stopPropagation()}
            style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain' }}
          />
        </div>
      )}
    </div>
  )
}
