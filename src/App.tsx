import { useState } from 'react'
import type { User, Tab, Production, Event } from '@/shared/types'
import { INITIAL_PRODUCTIONS, INITIAL_EVENTS } from '@/shared/constants'
import { nextId } from '@/shared/utils'
import { Sidebar } from '@/shared/components'
import { EquipePage, LoginPage, hasPermission } from '@/features/auth'
import { Dashboard } from '@/features/dashboard'
import { ProducaoPage } from '@/features/production'
import { EstoquePage } from '@/features/inventory'
import { EventosPage } from '@/features/events'
import { ForumPage } from '@/features/forum'

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [productions, setProductions] = useState<Production[]>(INITIAL_PRODUCTIONS)
  const [events, setEvents] = useState<Event[]>(INITIAL_EVENTS)

  function addProduction(p: Omit<Production, 'id'>) {
    setProductions((prev) => [...prev, { ...p, id: nextId(prev) }])
  }

  function addEvent(e: Omit<Event, 'id'>) {
    setEvents((prev) => [...prev, { ...e, id: nextId(prev) }])
  }

  if (!user) {
    return <LoginPage onLogin={setUser} />
  }

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--background)' }}>
      <Sidebar
        user={user}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={() => {
          setUser(null)
          setActiveTab('dashboard')
        }}
      />
      <main className="flex-1 px-8 py-8 max-w-4xl">
        {activeTab === 'dashboard' && (
          <Dashboard user={user} productions={productions} events={events} />
        )}
        {activeTab === 'producao' && (
          <ProducaoPage user={user} productions={productions} onAdd={addProduction} />
        )}
        {activeTab === 'estoque' && <EstoquePage user={user} />}
        {activeTab === 'eventos' && <EventosPage user={user} events={events} onAdd={addEvent} />}
        {activeTab === 'forum' && <ForumPage user={user} />}
        {activeTab === 'equipe' && hasPermission(user, 'users:manage') && (
          <EquipePage user={user} onCurrentUserUpdated={setUser} />
        )}
      </main>
    </div>
  )
}
