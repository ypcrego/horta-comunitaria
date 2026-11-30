import { useState } from 'react'
import type React from 'react'
import type { InventoryItem, InventoryMovement, User } from '@/shared/types'
import {
  INVENTORY_CATEGORIES,
  INVENTORY_MOVEMENT_LABELS,
  INVENTORY_STATUS_LABELS,
} from '@/shared/constants'
import { formatDateTime } from '@/shared/utils'
import { hasPermission } from '@/features/auth'
import {
  Badge,
  Card,
  FeedbackBanner,
  FormField,
  SelectInput,
  StatCard,
  TextInput,
} from '@/shared/components'
import {
  getActiveLoans,
  getItemActiveLoans,
  getItemRequesters,
  getItemStatus,
} from '../lib/inventory'
import { useInventory } from '../hooks/useInventory'

type Feedback = {
  type: 'success' | 'error'
  message: string
}

function quantityLabel(quantity: number) {
  return quantity === 1 ? '1 unidade' : `${quantity} unidades`
}

export function EstoquePage({ user }: { user: User }) {
  const { items, movements, requestItem, approveLoan, returnLoan, addItem } = useInventory()
  const [showAddForm, setShowAddForm] = useState(false)
  const [addName, setAddName] = useState('')
  const [addCategory, setAddCategory] = useState<string>(INVENTORY_CATEGORIES[0])
  const [addQuantity, setAddQuantity] = useState('1')
  const [requestingItemId, setRequestingItemId] = useState<number | null>(null)
  const [requestQuantity, setRequestQuantity] = useState('1')
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const isCoord = hasPermission(user, 'inventory:manage')
  const canRequest = hasPermission(user, 'inventory:request')
  const activeLoans = getActiveLoans(movements)
  const requestingItem = items.find((item) => item.id === requestingItemId) ?? null
  const availableUnits = items.reduce((total, item) => total + item.availableQuantity, 0)
  const totalUnits = items.reduce((total, item) => total + item.totalQuantity, 0)
  const inUseUnits = activeLoans.reduce((total, loan) => total + loan.quantity, 0)
  const itemsInUse = new Set(activeLoans.map((loan) => loan.itemId)).size

  const stats = [
    { label: 'Itens cadastrados', value: String(items.length), sub: 'tipos de ferramentas' },
    {
      label: 'Unidades disponíveis',
      value: String(availableUnits),
      sub: `de ${totalUnits} no total`,
    },
    {
      label: 'Unidades em uso',
      value: String(inUseUnits),
      sub: `${itemsInUse} item(ns) solicitado(s)`,
    },
    { label: 'Retiradas ativas', value: String(activeLoans.length), sub: 'aguardando devolução' },
  ]

  function openAddForm() {
    if (!isCoord) return
    setRequestingItemId(null)
    setFeedback(null)
    setShowAddForm((current) => !current)
  }

  function openRequestForm(item: InventoryItem) {
    if (!canRequest) return
    setShowAddForm(false)
    setFeedback(null)
    setRequestingItemId(item.id)
    setRequestQuantity('1')
  }

  function handleAddItem(e: React.FormEvent) {
    e.preventDefault()
    if (!isCoord) return
    const quantity = Number.parseInt(addQuantity, 10)
    const toolName = addName.trim()
    const error = addItem({ name: toolName, category: addCategory, quantity }, user.name)

    if (error) {
      setFeedback({ type: 'error', message: error })
      return
    }

    setFeedback({
      type: 'success',
      message: `${toolName} cadastrada. A quantidade disponível no estoque foi atualizada.`,
    })
    setAddName('')
    setAddCategory(INVENTORY_CATEGORIES[0])
    setAddQuantity('1')
    setShowAddForm(false)
  }

  function handleRequestItem(e: React.FormEvent) {
    e.preventDefault()
    if (!canRequest || !requestingItem) return

    const quantity = Number.parseInt(requestQuantity, 10)
    const error = requestItem(requestingItem.id, quantity, user.name)
    if (error) {
      setFeedback({ type: 'error', message: error })
      return
    }

    setFeedback({
      type: 'success',
      message: `Solicitação registrada. ${requestingItem.name} está como ${INVENTORY_STATUS_LABELS.solicitada}.`,
    })
    setRequestingItemId(null)
    setRequestQuantity('1')
  }

  function handleApproveLoan(loan: InventoryMovement) {
    if (!isCoord) return
    const error = approveLoan(loan.id, user.name)
    if (error) {
      setFeedback({ type: 'error', message: error })
      return
    }

    setFeedback({
      type: 'success',
      message: `Retirada de ${loan.itemName} para ${loan.actor} aprovada.`,
    })
  }

  function handleReturnLoan(loan: InventoryMovement) {
    if (!isCoord) return
    const error = returnLoan(loan.id, user.name)
    if (error) {
      setFeedback({ type: 'error', message: error })
      return
    }

    setFeedback({
      type: 'success',
      message: `Devolução registrada. ${quantityLabel(loan.quantity)} de ${loan.itemName} ${
        loan.quantity === 1 ? 'voltou' : 'voltaram'
      } ao estoque.`,
    })
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl mb-1" style={{ fontFamily: 'Fraunces, serif' }}>
            Estoque
          </h2>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            Consulta de ferramentas, solicitações de retirada e devoluções.
          </p>
        </div>
        {isCoord && (
          <button
            onClick={openAddForm}
            className="px-4 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
            style={{
              background: 'var(--primary)',
              color: 'var(--primary-foreground)',
              borderRadius: 'var(--radius)',
            }}
          >
            + Nova ferramenta
          </button>
        )}
      </div>

      {!isCoord && (
        <FeedbackBanner type="warning" className="mb-6">
          Você pode solicitar a retirada de ferramentas disponíveis. O cadastro de novos itens e o
          registro de devoluções são restritos ao coordenador.
        </FeedbackBanner>
      )}

      {feedback && (
        <FeedbackBanner type={feedback.type} className="mb-4">
          {feedback.message}
        </FeedbackBanner>
      )}

      {showAddForm && isCoord && (
        <Card className="mb-6 p-5">
          <h3 className="text-base mb-4" style={{ fontFamily: 'Fraunces, serif' }}>
            Nova ferramenta
          </h3>
          <form onSubmit={handleAddItem} className="flex flex-wrap gap-4 items-end">
            <FormField htmlFor="inventory-name" label="Nome" className="flex-1 min-w-44">
              <TextInput
                id="inventory-name"
                value={addName}
                onChange={(e) => setAddName(e.target.value)}
                required
                placeholder="ex: Serrote"
              />
            </FormField>
            <FormField htmlFor="inventory-category" label="Categoria" className="flex-1 min-w-40">
              <SelectInput
                id="inventory-category"
                value={addCategory}
                onChange={(e) => setAddCategory(e.target.value)}
              >
                {INVENTORY_CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </SelectInput>
            </FormField>
            <FormField htmlFor="inventory-quantity" label="Quantidade" className="w-28">
              <TextInput
                id="inventory-quantity"
                type="number"
                min="1"
                step="1"
                value={addQuantity}
                onChange={(e) => setAddQuantity(e.target.value)}
                required
              />
            </FormField>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2.5 text-sm"
                style={{ color: 'var(--muted-foreground)' }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 text-sm font-medium"
                style={{
                  background: 'var(--primary)',
                  color: 'var(--primary-foreground)',
                  borderRadius: 'var(--radius)',
                }}
              >
                Cadastrar ferramenta
              </button>
            </div>
          </form>
        </Card>
      )}

      {requestingItem && (
        <Card aria-label="Solicitação de retirada" className="mb-6 p-5">
          <h3 className="text-base mb-1" style={{ fontFamily: 'Fraunces, serif' }}>
            Retirar: {requestingItem.name}
          </h3>
          <p className="text-xs mb-4" style={{ color: 'var(--muted-foreground)' }}>
            Disponível: {requestingItem.availableQuantity} de {requestingItem.totalQuantity}{' '}
            unidades.
          </p>
          <form onSubmit={handleRequestItem} className="flex flex-wrap gap-4 items-end">
            <FormField htmlFor="request-quantity" label="Quantidade" className="w-32">
              <TextInput
                id="request-quantity"
                type="number"
                min="1"
                step="1"
                value={requestQuantity}
                onChange={(e) => setRequestQuantity(e.target.value)}
                required
              />
            </FormField>
            <p className="text-sm pb-2.5" style={{ color: 'var(--muted-foreground)' }}>
              Solicitante: <strong style={{ color: 'var(--foreground)' }}>{user.name}</strong>
            </p>
            <div className="flex gap-2 ml-auto">
              <button
                type="button"
                onClick={() => setRequestingItemId(null)}
                className="px-4 py-2.5 text-sm"
                style={{ color: 'var(--muted-foreground)' }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 text-sm font-medium"
                style={{
                  background: 'var(--primary)',
                  color: 'var(--primary-foreground)',
                  borderRadius: 'var(--radius)',
                }}
              >
                Confirmar solicitação
              </button>
            </div>
          </form>
        </Card>
      )}

      <div
        className="grid gap-4 mb-6"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}
      >
        {stats.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} sub={stat.sub} />
        ))}
      </div>

      <div
        className="grid gap-4 mb-8"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}
      >
        {items.map((item) => {
          const status = getItemStatus(item, movements)
          const itemLoans = getItemActiveLoans(movements, item.id)
          const requesters = getItemRequesters(movements, item.id)
          const inUse = itemLoans.reduce((total, loan) => total + loan.quantity, 0)

          return (
            <Card as="article" key={item.id} aria-label={`Ferramenta ${item.name}`} className="p-5">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-base" style={{ fontFamily: 'Fraunces, serif' }}>
                    {item.name}
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                    {item.category}
                  </p>
                </div>
                <Badge tone={status === 'disponivel' ? 'success' : 'warning'} className="shrink-0">
                  {INVENTORY_STATUS_LABELS[status]}
                </Badge>
              </div>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex items-center justify-between gap-3">
                  <span style={{ color: 'var(--muted-foreground)' }}>Disponível</span>
                  <span className="font-medium" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {item.availableQuantity} de {item.totalQuantity} disponíveis
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span style={{ color: 'var(--muted-foreground)' }}>Em uso</span>
                  <span className="font-medium" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {inUse} {inUse === 1 ? 'unidade' : 'unidades'}
                  </span>
                </div>
              </div>

              {requesters.length > 0 && (
                <p className="text-xs mb-4" style={{ color: 'var(--muted-foreground)' }}>
                  Solicitante(s):{' '}
                  <strong style={{ color: 'var(--foreground)' }}>{requesters.join(', ')}</strong>
                </p>
              )}

              {item.availableQuantity > 0 ? (
                <button
                  onClick={() => openRequestForm(item)}
                  aria-label={`Solicitar retirada de ${item.name}`}
                  className="w-full px-3 py-2 text-sm font-medium transition-opacity hover:opacity-90"
                  style={{
                    background: 'var(--primary)',
                    color: 'var(--primary-foreground)',
                    borderRadius: 'var(--radius)',
                  }}
                >
                  Solicitar retirada
                </button>
              ) : (
                <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                  Todas as unidades estão em uso.
                </p>
              )}
            </Card>
          )
        })}
      </div>

      <Card className="mb-8 p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-base" style={{ fontFamily: 'Fraunces, serif' }}>
            Retiradas em andamento
          </h3>
          <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
            {activeLoans.length} {activeLoans.length === 1 ? 'retirada ativa' : 'retiradas ativas'}
          </span>
        </div>

        {activeLoans.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            Nenhuma ferramenta em uso no momento.
          </p>
        ) : (
          <div>
            {activeLoans.map((loan) => (
              <div
                key={loan.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
                style={{ borderBottom: '1px solid var(--muted)' }}
              >
                <div>
                  <p className="text-sm font-medium">
                    {loan.itemName}{' '}
                    <span
                      className="text-xs font-normal"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      ({quantityLabel(loan.quantity)})
                    </span>
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                    Solicitado por {loan.actor} em {formatDateTime(loan.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge tone="warning">Em andamento</Badge>
                  {loan.approvedBy && (
                    <Badge tone="success">Aprovada por {loan.approvedBy}</Badge>
                  )}
                  {isCoord ? (
                    <>
                      {!loan.approvedBy && (
                        <button
                          onClick={() => handleApproveLoan(loan)}
                          aria-label={`Aprovar retirada de ${loan.itemName} para ${loan.actor}`}
                          className="px-3 py-1.5 text-xs font-medium"
                          style={{
                            background: 'var(--primary)',
                            color: 'var(--primary-foreground)',
                            borderRadius: 'var(--radius)',
                          }}
                        >
                          Aprovar retirada
                        </button>
                      )}
                      <button
                        onClick={() => handleReturnLoan(loan)}
                        aria-label={`Registrar devolução de ${loan.itemName} para ${loan.actor}`}
                        className="px-3 py-1.5 text-xs font-medium"
                        style={{
                          background: 'var(--secondary)',
                          color: 'var(--secondary-foreground)',
                          borderRadius: 'var(--radius)',
                        }}
                      >
                        Registrar devolução
                      </button>
                    </>
                  ) : (
                    <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                      A devolução é registrada pelo coordenador.
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <div className="px-5 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="text-base" style={{ fontFamily: 'Fraunces, serif' }}>
            Histórico de movimentações
          </h3>
        </div>
        {movements.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm" style={{ color: 'var(--muted-foreground)' }}>
            Nenhuma movimentação registrada.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Data/hora', 'Movimentação', 'Ferramenta', 'Qtd.', 'Responsável'].map(
                  (header) => (
                    <th
                      key={header}
                      className="text-left px-5 py-3 text-xs uppercase tracking-widest font-medium"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      {header}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {[...movements].reverse().map((movement) => (
                <tr key={movement.id} style={{ borderBottom: '1px solid var(--muted)' }}>
                  <td
                    className="px-5 py-3 text-xs"
                    style={{ color: 'var(--muted-foreground)', fontVariantNumeric: 'tabular-nums' }}
                  >
                    {formatDateTime(movement.createdAt)}
                  </td>
                  <td className="px-5 py-3">{INVENTORY_MOVEMENT_LABELS[movement.type]}</td>
                  <td className="px-5 py-3">{movement.itemName}</td>
                  <td
                    className="px-5 py-3 font-medium"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {movement.quantity}
                  </td>
                  <td className="px-5 py-3 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                    {movement.actor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
