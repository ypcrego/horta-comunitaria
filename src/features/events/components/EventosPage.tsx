import { useState } from 'react'
import type React from 'react'
import type { User, Event } from '@/shared/types'
import { today, formatDate } from '@/shared/utils'
import { hasPermission } from '@/features/auth'
import {
  Badge,
  Card,
  FeedbackBanner,
  FormField,
  TextInput,
  TextareaInput,
} from '@/shared/components'

export function EventosPage({
  user,
  events,
  onAdd,
}: {
  user: User
  events: Event[]
  onAdd: (e: Omit<Event, 'id'>) => void
}) {
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [capacity, setCapacity] = useState('')
  const [description, setDescription] = useState('')
  const [success, setSuccess] = useState(false)
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')

  const isCoord = hasPermission(user, 'events:create')

  const upcoming = events.filter((e) => e.date >= today())
  const past = events.filter((e) => e.date < today())
  const displayed = tab === 'upcoming' ? upcoming : past

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isCoord) return
    onAdd({
      title,
      date,
      time,
      capacity: parseInt(capacity),
      description,
      createdBy: user.name,
    })
    setTitle('')
    setDate('')
    setTime('')
    setCapacity('')
    setDescription('')
    setShowForm(false)
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl mb-1" style={{ fontFamily: 'Fraunces, serif' }}>
            Eventos
          </h2>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            Visitas guiadas, oficinas e ações externas.
          </p>
        </div>
        {isCoord && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
            style={{
              background: 'var(--primary)',
              color: 'var(--primary-foreground)',
              borderRadius: 'var(--radius)',
            }}
          >
            + Novo evento
          </button>
        )}
      </div>

      {!isCoord && (
        <FeedbackBanner type="warning" className="mb-6">
          Você está visualizando os eventos como voluntário. O agendamento de novos eventos é
          restrito ao coordenador.
        </FeedbackBanner>
      )}

      {success && (
        <FeedbackBanner type="success" className="mb-4">
          Evento criado com sucesso e adicionado à lista de próximos eventos.
        </FeedbackBanner>
      )}

      {showForm && isCoord && (
        <Card className="mb-6 p-5">
          <h3 className="text-base mb-4" style={{ fontFamily: 'Fraunces, serif' }}>
            Novo Evento
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField htmlFor="event-title" label="Título">
              <TextInput
                id="event-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="ex: Visita guiada — Turma de Biologia"
              />
            </FormField>

            <div className="flex gap-4 flex-wrap">
              <FormField htmlFor="event-date" label="Data" className="flex-1 min-w-36">
                <TextInput
                  id="event-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  min={today()}
                />
              </FormField>
              <FormField htmlFor="event-time" label="Horário" className="flex-1 min-w-28">
                <TextInput
                  id="event-time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                />
              </FormField>
              <FormField htmlFor="event-capacity" label="Vagas" className="flex-1 min-w-28">
                <TextInput
                  id="event-capacity"
                  type="number"
                  min="1"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  required
                  placeholder="ex: 30"
                />
              </FormField>
            </div>

            <FormField htmlFor="event-description" label="Descrição">
              <TextareaInput
                id="event-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Descreva brevemente o evento…"
                className="resize-none"
              />
            </FormField>

            <div className="flex gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm"
                style={{ color: 'var(--muted-foreground)' }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium"
                style={{
                  background: 'var(--primary)',
                  color: 'var(--primary-foreground)',
                  borderRadius: 'var(--radius)',
                }}
              >
                Agendar evento
              </button>
            </div>
          </form>
        </Card>
      )}

      <div
        className="flex gap-1 mb-5 p-1"
        style={{
          background: 'var(--muted)',
          borderRadius: 'var(--radius)',
          display: 'inline-flex',
        }}
      >
        {(['upcoming', 'past'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="px-4 py-1.5 text-sm transition-all"
            style={{
              background: tab === t ? 'var(--card)' : 'transparent',
              color: tab === t ? 'var(--foreground)' : 'var(--muted-foreground)',
              borderRadius: 'var(--radius)',
              fontWeight: tab === t ? 500 : 400,
              border: tab === t ? '1px solid var(--border)' : '1px solid transparent',
            }}
          >
            {t === 'upcoming' ? `Próximos (${upcoming.length})` : `Histórico (${past.length})`}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {displayed.length === 0 && (
          <Card className="text-center py-12 text-sm" style={{ color: 'var(--muted-foreground)' }}>
            {tab === 'upcoming'
              ? 'Nenhum evento futuro agendado.'
              : 'Nenhum evento passado no histórico.'}
          </Card>
        )}
        {displayed.map((ev) => (
          <Card as="article" key={ev.id} className="flex gap-4 p-5">
            <div
              className="shrink-0 text-center px-3 py-1.5"
              style={{
                background: tab === 'upcoming' ? 'var(--primary)' : 'var(--muted)',
                color: tab === 'upcoming' ? 'var(--primary-foreground)' : 'var(--muted-foreground)',
                borderRadius: 'var(--radius)',
                minWidth: 56,
              }}
            >
              <p className="text-xs uppercase tracking-wide opacity-80">
                {new Date(ev.date + 'T00:00:00').toLocaleDateString('pt-BR', { month: 'short' })}
              </p>
              <p className="text-2xl font-semibold" style={{ fontFamily: 'Fraunces, serif' }}>
                {ev.date.split('-')[2]}
              </p>
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-sm">{ev.title}</p>
                {!isCoord && <Badge tone="neutral">somente leitura</Badge>}
              </div>
              {ev.description && (
                <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>
                  {ev.description}
                </p>
              )}
              <div className="flex gap-4 mt-2 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                <span>{formatDate(ev.date)}</span>
                <span>{ev.time}</span>
                <span>{ev.capacity} vagas</span>
                <span>por {ev.createdBy}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
