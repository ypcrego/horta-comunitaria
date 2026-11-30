import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { ForumState, User } from '@/shared/types'
import { FORUM_STORAGE_KEY } from '@/shared/constants'
import { LOCAL_STORAGE_SAVE_ERROR } from '@/shared/utils'
import { ForumPage } from './ForumPage'

vi.mock('../lib/image', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/image')>()
  return {
    ...actual,
    imageFileToDataUrl: vi.fn(async () => 'data:image/png;base64,Zm90bw=='),
  }
})

const IMAGE_DATA_URL = 'data:image/png;base64,Zm90bw=='

const coordinator: User = {
  name: 'Ana Beatriz Costa',
  email: 'coordenador@ufrn.br',
  role: 'coordenador',
}

const volunteer: User = {
  name: 'Carlos Eduardo Lima',
  email: 'voluntario@ufrn.br',
  role: 'voluntario',
}

function renderPage(user: User = volunteer) {
  render(<ForumPage user={user} />)
}

function storedState() {
  const raw = window.localStorage.getItem(FORUM_STORAGE_KEY)
  if (!raw) throw new Error('Fórum não encontrado no localStorage')
  return JSON.parse(raw) as ForumState
}

describe('ForumPage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    window.localStorage.clear()
  })

  it('lista os tópicos, respostas e categorias do fórum', () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 2, name: 'Fórum' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Mutirão de limpeza e preparo dos canteiros' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Dúvida sobre adubação orgânica no Canteiro 3' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Comunicado: nova escala de rega' }),
    ).toBeInTheDocument()

    expect(screen.getByTestId('forum-stat-topics')).toHaveTextContent('3')
    expect(screen.getByTestId('forum-stat-replies')).toHaveTextContent('3')
    expect(screen.getByTestId('forum-stat-categories')).toHaveTextContent('3')

    expect(screen.getByRole('button', { name: 'Todas (3)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Comunicados (1)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mutirões (1)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dúvidas (1)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Plantio e manejo (0)' })).toBeInTheDocument()
  })

  it('cria um novo tópico e mantém os dados após remontar a página', () => {
    renderPage(volunteer)

    fireEvent.click(screen.getByRole('button', { name: '+ Novo tópico' }))
    expect(screen.getByRole('heading', { level: 3, name: 'Novo tópico' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Título'), {
      target: { value: '  Oficina de compostagem  ' },
    })
    fireEvent.change(screen.getByLabelText('Categoria'), {
      target: { value: 'Mutirões' },
    })
    fireEvent.change(screen.getByLabelText('Mensagem'), {
      target: { value: 'Vamos nos encontrar no sábado pela manhã.' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Publicar tópico' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Tópico "Oficina de compostagem" publicado no fórum.',
    )
    expect(screen.getByTestId('forum-stat-topics')).toHaveTextContent('4')

    const topicCard = screen.getByRole('article', {
      name: 'Tópico: Oficina de compostagem',
    })
    expect(within(topicCard).getByText('Mutirões')).toBeInTheDocument()
    expect(within(topicCard).getByText(/por Carlos Eduardo Lima/)).toBeInTheDocument()
    expect(
      within(topicCard).getByText('Vamos nos encontrar no sábado pela manhã.'),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('article')[0]).toBe(topicCard)

    const stored = storedState()
    expect(stored.topics.find((topic) => topic.title === 'Oficina de compostagem')).toMatchObject({
      category: 'Mutirões',
      author: 'Carlos Eduardo Lima',
      message: 'Vamos nos encontrar no sábado pela manhã.',
      replies: [],
    })

    cleanup()
    renderPage(volunteer)

    expect(screen.getByRole('button', { name: 'Oficina de compostagem' })).toBeInTheDocument()
  })

  it('exibe erro e não cria tópico quando a gravação falha', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    renderPage(volunteer)

    fireEvent.click(screen.getByRole('button', { name: '+ Novo tópico' }))
    fireEvent.change(screen.getByLabelText('Título'), {
      target: { value: 'Tópico sem persistência' },
    })
    fireEvent.change(screen.getByLabelText('Mensagem'), {
      target: { value: 'Este tópico não deve ser salvo.' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Publicar tópico' }))

    expect(screen.getByRole('alert')).toHaveTextContent(LOCAL_STORAGE_SAVE_ERROR)
    expect(screen.getByTestId('forum-stat-topics')).toHaveTextContent('3')
    expect(
      screen.queryByRole('button', { name: 'Tópico sem persistência' }),
    ).not.toBeInTheDocument()
    expect(window.localStorage.getItem(FORUM_STORAGE_KEY)).toBeNull()
  })

  it('filtra os tópicos por categoria', () => {
    renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Dúvidas (1)' }))

    expect(
      screen.getByRole('article', { name: 'Tópico: Dúvida sobre adubação orgânica no Canteiro 3' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('article', { name: 'Tópico: Comunicado: nova escala de rega' }),
    ).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Todas (3)' }))

    expect(
      screen.getByRole('article', { name: 'Tópico: Comunicado: nova escala de rega' }),
    ).toBeInTheDocument()
  })

  it('abre um tópico, publica uma resposta e exibe autor e data', () => {
    renderPage(coordinator)

    fireEvent.click(screen.getByRole('button', { name: 'Comunicado: nova escala de rega' }))

    const detail = screen.getByRole('region', {
      name: 'Tópico Comunicado: nova escala de rega',
    })
    expect(
      screen.getByRole('heading', { level: 3, name: 'Comunicado: nova escala de rega' }),
    ).toHaveFocus()
    expect(
      within(detail).getByText('Nenhuma resposta ainda. Seja a primeira pessoa a comentar.'),
    ).toBeInTheDocument()

    fireEvent.change(within(detail).getByLabelText('Resposta'), {
      target: { value: 'Posso cobrir a manhã de quinta-feira.' },
    })
    fireEvent.click(within(detail).getByRole('button', { name: 'Enviar resposta' }))

    expect(screen.getByRole('status')).toHaveTextContent('Resposta publicada no tópico.')
    expect(within(detail).getByText('Posso cobrir a manhã de quinta-feira.')).toBeInTheDocument()
    expect(within(detail).getAllByText('Ana Beatriz Costa').length).toBeGreaterThan(0)
    expect(within(detail).getAllByText(/\d{2}\/\d{2}\/\d{4}/).length).toBeGreaterThanOrEqual(2)

    const stored = storedState()
    expect(stored.topics.find((topic) => topic.id === 3)?.replies[0]).toMatchObject({
      author: 'Ana Beatriz Costa',
      message: 'Posso cobrir a manhã de quinta-feira.',
    })

    fireEvent.click(within(detail).getByRole('button', { name: '← Voltar ao fórum' }))

    expect(screen.getByRole('button', { name: 'Comunicado: nova escala de rega' })).toHaveFocus()

    const topicCard = screen.getByRole('article', {
      name: 'Tópico: Comunicado: nova escala de rega',
    })
    expect(within(topicCard).getByText('1 resposta')).toBeInTheDocument()
    expect(screen.getByTestId('forum-stat-replies')).toHaveTextContent('4')
  })

  it('publica tópico com foto e permite ampliar a imagem', async () => {
    renderPage(volunteer)

    fireEvent.click(screen.getByRole('button', { name: '+ Novo tópico' }))
    fireEvent.change(screen.getByLabelText('Título'), {
      target: { value: 'Registro com foto' },
    })
    fireEvent.change(screen.getByLabelText('Mensagem'), {
      target: { value: 'Foto do canteiro após o mutirão.' },
    })

    const file = new File(['foto'], 'canteiro.png', { type: 'image/png' })
    fireEvent.change(screen.getByLabelText('Foto (opcional)'), {
      target: { files: [file] },
    })

    expect(await screen.findByAltText('Prévia da foto anexada')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Publicar tópico' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Tópico "Registro com foto" publicado no fórum.',
    )

    const topicCard = screen.getByRole('article', { name: 'Tópico: Registro com foto' })
    const thumbnail = within(topicCard).getByAltText('Foto do tópico Registro com foto')
    expect(thumbnail).toBeInTheDocument()

    fireEvent.click(
      within(topicCard).getByRole('button', {
        name: 'Ampliar foto: Foto do tópico Registro com foto',
      }),
    )

    expect(screen.getByRole('dialog', { name: 'Visualização da imagem' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Fechar visualização' })).toHaveFocus()

    fireEvent.click(screen.getByRole('button', { name: 'Fechar visualização' }))

    expect(screen.queryByRole('dialog', { name: 'Visualização da imagem' })).not.toBeInTheDocument()

    const stored = storedState()
    expect(stored.topics.find((topic) => topic.title === 'Registro com foto')?.imageDataUrl).toBe(
      IMAGE_DATA_URL,
    )
  })

  it('publica resposta com foto', async () => {
    renderPage(coordinator)

    fireEvent.click(screen.getByRole('button', { name: 'Comunicado: nova escala de rega' }))
    const detail = screen.getByRole('region', {
      name: 'Tópico Comunicado: nova escala de rega',
    })

    fireEvent.change(within(detail).getByLabelText('Resposta'), {
      target: { value: 'Segue a foto do quadro de rega.' },
    })
    const file = new File(['foto'], 'quadro.png', { type: 'image/png' })
    fireEvent.change(within(detail).getByLabelText('Foto (opcional)'), {
      target: { files: [file] },
    })

    expect(await within(detail).findByAltText('Prévia da foto anexada')).toBeInTheDocument()
    fireEvent.click(within(detail).getByRole('button', { name: 'Enviar resposta' }))

    expect(screen.getByRole('status')).toHaveTextContent('Resposta publicada no tópico.')
    expect(within(detail).getByAltText('Foto da resposta de Ana Beatriz Costa')).toBeInTheDocument()

    const stored = storedState()
    expect(stored.topics.find((topic) => topic.id === 3)?.replies[0]).toMatchObject({
      author: 'Ana Beatriz Costa',
      message: 'Segue a foto do quadro de rega.',
      imageDataUrl: IMAGE_DATA_URL,
    })
  })
})
