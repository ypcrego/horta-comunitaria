import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import {
  Badge,
  Card,
  FeedbackBanner,
  FormField,
  StatCard,
  TextInput,
} from './index'

describe('componentes visuais compartilhados', () => {
  afterEach(() => {
    cleanup()
  })

  it('renderiza o StatCard com rótulo, valor e complemento', () => {
    render(<StatCard label="Tópicos" value={3} sub="discussões abertas" testId="stat-topics" />)

    expect(screen.getByText('Tópicos')).toBeInTheDocument()
    expect(screen.getByTestId('stat-topics')).toHaveTextContent('3')
    expect(screen.getByText('discussões abertas')).toBeInTheDocument()
  })

  it('associa o rótulo do FormField ao controle', () => {
    render(
      <FormField htmlFor="name" label="Nome">
        <TextInput id="name" />
      </FormField>,
    )

    expect(screen.getByLabelText('Nome')).toBeInTheDocument()
  })

  it('usa status para sucesso e alert para erro', () => {
    const { rerender } = render(<FeedbackBanner type="success">Salvo</FeedbackBanner>)

    expect(screen.getByRole('status')).toHaveTextContent('Salvo')

    rerender(<FeedbackBanner type="error">Falhou</FeedbackBanner>)

    expect(screen.getByRole('alert')).toHaveTextContent('Falhou')
  })

  it('renderiza Card e Badge juntos', () => {
    render(
      <Card as="article" aria-label="Cartão de teste">
        <Badge tone="success">Ativo</Badge>
      </Card>,
    )

    expect(screen.getByRole('article', { name: 'Cartão de teste' })).toBeInTheDocument()
    expect(screen.getByText('Ativo')).toBeInTheDocument()
  })
})
