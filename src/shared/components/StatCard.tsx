import type { ReactNode } from 'react'
import { Card } from './Card'

export function StatCard({
  label,
  value,
  sub,
  testId,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  testId?: string
}) {
  return (
    <Card className="px-5 py-4">
      <p
        className="text-xs uppercase tracking-widest mb-2"
        style={{ color: 'var(--muted-foreground)' }}
      >
        {label}
      </p>
      <p
        data-testid={testId}
        className="text-2xl mb-0.5"
        style={{ fontFamily: 'Fraunces, serif', color: 'var(--primary)' }}
      >
        {value}
      </p>
      {sub !== undefined && (
        <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
          {sub}
        </p>
      )}
    </Card>
  )
}
