import type { ReactNode } from 'react'

export type FeedbackType = 'success' | 'error' | 'warning' | 'info'

const FEEDBACK_STYLES: Record<FeedbackType, { background: string; border: string; color: string }> =
  {
    success: { background: '#eaf4ec', border: '#6aaa7a', color: '#1e4d2b' },
    error: { background: '#fdf0ec', border: '#e2a090', color: 'var(--accent)' },
    warning: { background: '#fdf5e6', border: '#d4a84b', color: '#7a5c00' },
    info: { background: '#eef2f7', border: '#9db4c9', color: '#33506b' },
  }

export function FeedbackBanner({
  type = 'success',
  children,
  className = '',
}: {
  type?: FeedbackType
  children: ReactNode
  className?: string
}) {
  const style = FEEDBACK_STYLES[type]
  const role = type === 'error' ? 'alert' : type === 'success' ? 'status' : undefined

  return (
    <div
      role={role}
      className={`px-4 py-3 text-sm ${className}`.trim()}
      style={{
        background: style.background,
        border: `1px solid ${style.border}`,
        borderRadius: 'var(--radius)',
        color: style.color,
      }}
    >
      {children}
    </div>
  )
}
