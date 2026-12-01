import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, act, within } from '@testing-library/react'
import App from './App'

describe('Caracterização do App (comportamento original)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // Fixa o relógio na data base do protótipo para evitar falhas quando os eventos mock ficarem no passado
    vi.setSystemTime(new Date('2026-10-14T12:00:00Z'))
  })

  afterEach(() => {
    act(() => {
      vi.runOnlyPendingTimers()
    })
    vi.useRealTimers()
  })

  function loginAs(email: string, pass: string = 'senha123') {
    const emailInput = screen.getByPlaceholderText('seu@email.com')
    const passInput = screen.getByPlaceholderText('••••••••')
    const submitBtn = screen.getByRole('button', { name: /entrar/i })

    fireEvent.change(emailInput, { target: { value: email } })
    fireEvent.change(passInput, { target: { value: pass } })
    fireEvent.click(submitBtn)

    act(() => {
      vi.advanceTimersByTime(650)
    })
  }

  describe('1. Autenticação e Perfis', () => {
    it('deve realizar login com perfil coordenador', () => {
      render(<App />)
      expect(screen.getByText('Entrar no sistema')).toBeInTheDocument()

      loginAs('coordenador@ufrn.br', 'senha123')

      // Teste propositalmente quebrado para comprovar o bloqueio de merge na main (issue #21).
      expect(screen.getByText('Texto proposital que não existe')).toBeInTheDocument()
      expect(screen.getByText('Você tem acesso completo ao sistema de gestão.')).toBeInTheDocument()
      expect(screen.getByText('Ana Beatriz Costa')).toBeInTheDocument()
      expect(screen.getByText('Coordenador(a)')).toBeInTheDocument()
    })

    it('deve realizar login com perfil voluntário', () => {
      render(<App />)
      loginAs('voluntario@ufrn.br', 'senha123')

      expect(screen.getByText('Bom dia, Carlos.')).toBeInTheDocument()
      expect(
        screen.getByText('Você está logado como voluntário — acesso de leitura.'),
      ).toBeInTheDocument()
      expect(screen.getByText('Carlos Eduardo Lima')).toBeInTheDocument()
      expect(screen.getByText('Voluntário(a)')).toBeInTheDocument()
    })

    it('deve exibir mensagem de erro ao tentar logar com senha incorreta', () => {
      render(<App />)
      loginAs('coordenador@ufrn.br', 'senha-errada')

      expect(screen.getByText('E-mail ou senha incorretos.')).toBeInTheDocument()
      expect(screen.queryByText('Bom dia, Ana.')).not.toBeInTheDocument()
    })
  })

  describe('2. Permissões e restrições do Voluntário', () => {
    it('não deve permitir que o voluntário cadastre produção', () => {
      render(<App />)
      loginAs('voluntario@ufrn.br', 'senha123')

      fireEvent.click(screen.getByRole('button', { name: /produção/i }))

      expect(
        screen.getByText(
          /você está visualizando os dados como voluntário\. o cadastro de novos registros é restrito ao coordenador\./i,
        ),
      ).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /\+ novo registro/i })).not.toBeInTheDocument()
    })

    it('não deve permitir que o voluntário agende evento e deve exibir badge de somente leitura', () => {
      render(<App />)
      loginAs('voluntario@ufrn.br', 'senha123')

      fireEvent.click(screen.getByRole('button', { name: /eventos/i }))

      expect(
        screen.getByText(
          /você está visualizando os eventos como voluntário\. o agendamento de novos eventos é restrito ao coordenador\./i,
        ),
      ).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /\+ novo evento/i })).not.toBeInTheDocument()
      expect(screen.getAllByText('somente leitura').length).toBeGreaterThan(0)
    })
  })

  describe('3. Adicionar Produção (Coordenador)', () => {
    it('deve abrir formulário, cadastrar novo registro e exibir na tabela e somatório', () => {
      render(<App />)
      loginAs('coordenador@ufrn.br', 'senha123')

      fireEvent.click(screen.getByRole('button', { name: /produção/i }))

      const novoBtn = screen.getByRole('button', { name: /\+ novo registro/i })
      fireEvent.click(novoBtn)

      expect(screen.getByText('Novo registro de produção')).toBeInTheDocument()

      const pesoInput = screen.getByPlaceholderText('ex: 12.5')
      fireEvent.change(pesoInput, { target: { value: '14.2' } })

      const salvarBtn = screen.getByRole('button', { name: /salvar/i })
      fireEvent.click(salvarBtn)

      expect(screen.getByText(/registro salvo com sucesso para/i)).toBeInTheDocument()
      expect(screen.getByText('14.2')).toBeInTheDocument()
      expect(screen.getAllByText('Ana Beatriz Costa').length).toBeGreaterThan(0)
    })
  })

  describe('4. Criar Evento (Coordenador)', () => {
    it('deve abrir formulário, agendar novo evento e exibir nos cards', () => {
      render(<App />)
      loginAs('coordenador@ufrn.br', 'senha123')

      fireEvent.click(screen.getByRole('button', { name: /eventos/i }))

      const novoBtn = screen.getByRole('button', { name: /\+ novo evento/i })
      fireEvent.click(novoBtn)

      expect(screen.getByText('Novo Evento')).toBeInTheDocument()

      fireEvent.change(screen.getByPlaceholderText('ex: Visita guiada — Turma de Biologia'), {
        target: { value: 'Oficina de Compostagem Avançada' },
      })
      fireEvent.change(screen.getByPlaceholderText('ex: 30'), {
        target: { value: '18' },
      })
      fireEvent.change(screen.getByPlaceholderText('Descreva brevemente o evento…'), {
        target: { value: 'Aprenda técnicas de adubação orgânica e manejo do solo.' },
      })

      // Select date and time
      const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement
      const timeInput = document.querySelector('input[type="time"]') as HTMLInputElement
      fireEvent.change(dateInput, { target: { value: '2026-11-20' } })
      fireEvent.change(timeInput, { target: { value: '10:30' } })

      const agendarBtn = screen.getByRole('button', { name: /agendar evento/i })
      fireEvent.click(agendarBtn)

      expect(
        screen.getByText(/evento criado com sucesso e adicionado à lista de próximos eventos\./i),
      ).toBeInTheDocument()
      expect(screen.getByText('Oficina de Compostagem Avançada')).toBeInTheDocument()
      expect(screen.getByText('10:30')).toBeInTheDocument()
      expect(screen.getByText('18 vagas')).toBeInTheDocument()
      expect(screen.getAllByText(/por Ana Beatriz Costa/i).length).toBeGreaterThanOrEqual(2)
    })
  })

  describe('5. Navegação entre abas e logout', () => {
    it('deve alternar entre Painel, Produção, Eventos e realizar Logout', () => {
      render(<App />)
      loginAs('coordenador@ufrn.br', 'senha123')

      // Inicialmente no Painel
      expect(screen.getByText('Últimos registros de produção')).toBeInTheDocument()

      // Navegar para Produção
      fireEvent.click(screen.getByRole('button', { name: /produção/i }))
      expect(screen.getByRole('heading', { level: 2, name: 'Produção' })).toBeInTheDocument()

      // Navegar para Eventos
      fireEvent.click(screen.getByRole('button', { name: /eventos/i }))
      expect(screen.getByRole('heading', { level: 2, name: 'Eventos' })).toBeInTheDocument()

      // Voltar para Painel
      fireEvent.click(screen.getByRole('button', { name: /painel/i }))
      expect(screen.getByText('Últimos registros de produção')).toBeInTheDocument()

      // Logout
      fireEvent.click(screen.getByRole('button', { name: /sair do sistema/i }))
      expect(screen.getByText('Entrar no sistema')).toBeInTheDocument()
    })
  })

  describe('6. Controle de acesso por perfil (Coordenador e Voluntário)', () => {
    beforeEach(() => {
      window.localStorage.clear()
    })

    afterEach(() => {
      window.localStorage.clear()
    })

    it('libera gestão de canteiros, aprovação de ferramentas e moderação do fórum para Coordenador', () => {
      render(<App />)
      loginAs('coordenador@ufrn.br', 'senha123')

      expect(screen.getByTestId('sidebar-user-role')).toHaveTextContent('Coordenador(a)')

      // Produção e gestão de canteiros
      fireEvent.click(screen.getByRole('button', { name: /produção/i }))
      expect(screen.getByRole('button', { name: '+ Novo registro' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '+ Novo canteiro' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Editar Canteiro 1' })).toBeInTheDocument()

      // Estoque e aprovação de ferramentas
      fireEvent.click(screen.getByRole('button', { name: /estoque/i }))
      expect(screen.getByRole('button', { name: '+ Nova ferramenta' })).toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: 'Solicitar retirada de Enxada' }))
      fireEvent.click(screen.getByRole('button', { name: /confirmar solicitação/i }))

      const approveBtn = screen.getByRole('button', {
        name: 'Aprovar retirada de Enxada para Ana Beatriz Costa',
      })
      fireEvent.click(approveBtn)
      expect(screen.getByText('Aprovada por Ana Beatriz Costa')).toBeInTheDocument()
      expect(
        screen.getByRole('button', {
          name: 'Registrar devolução de Enxada para Ana Beatriz Costa',
        }),
      ).toBeInTheDocument()

      // Eventos
      fireEvent.click(screen.getByRole('button', { name: /eventos/i }))
      expect(screen.getByRole('button', { name: '+ Novo evento' })).toBeInTheDocument()

      // Fórum e moderação
      fireEvent.click(screen.getByRole('button', { name: /fórum/i }))
      fireEvent.click(
        screen.getByRole('button', { name: 'Fixar tópico Comunicado: nova escala de rega' }),
      )
      expect(screen.getByRole('status')).toHaveTextContent('Tópico fixado no topo do fórum.')

      fireEvent.click(
        screen.getByRole('button', { name: 'Mutirão de limpeza e preparo dos canteiros' }),
      )
      const detail = screen.getByRole('region', {
        name: 'Tópico Mutirão de limpeza e preparo dos canteiros',
      })
      expect(
        within(detail).getByRole('button', {
          name: 'Remover tópico Mutirão de limpeza e preparo dos canteiros',
        }),
      ).toBeInTheDocument()
      fireEvent.click(
        within(detail).getByRole('button', { name: 'Remover resposta de Carlos Eduardo Lima' }),
      )
      expect(within(detail).getByRole('status')).toHaveTextContent(
        'Resposta removida pelo coordenador.',
      )
    })

    it('permite ações operacionais ao Voluntário e oculta ações exclusivas de coordenação', () => {
      render(<App />)
      loginAs('voluntario@ufrn.br', 'senha123')

      expect(screen.getByTestId('sidebar-user-role')).toHaveTextContent('Voluntário(a)')

      // Produção: pode registrar atividades (+ Novo plantio), sem gestão de canteiros ou produção em kg
      fireEvent.click(screen.getByRole('button', { name: /produção/i }))
      expect(screen.getByRole('button', { name: '+ Novo plantio' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: '+ Novo registro' })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: '+ Novo canteiro' })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Editar Canteiro 1' })).not.toBeInTheDocument()

      // Estoque: pode solicitar ferramentas, sem cadastro, aprovação ou devolução
      fireEvent.click(screen.getByRole('button', { name: /estoque/i }))
      expect(screen.queryByRole('button', { name: '+ Nova ferramenta' })).not.toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: 'Solicitar retirada de Enxada' }))
      fireEvent.click(screen.getByRole('button', { name: /confirmar solicitação/i }))
      expect(screen.queryByRole('button', { name: /aprovar retirada/i })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /registrar devolução/i })).not.toBeInTheDocument()

      // Eventos: apenas visualização
      fireEvent.click(screen.getByRole('button', { name: /eventos/i }))
      expect(screen.queryByRole('button', { name: '+ Novo evento' })).not.toBeInTheDocument()

      // Sidebar oculta a aba administrativa Equipe para Voluntário
      expect(screen.queryByRole('button', { name: /equipe/i })).not.toBeInTheDocument()

      // Fórum: pode criar e responder tópicos, sem ações de moderação
      fireEvent.click(screen.getByRole('button', { name: /fórum/i }))
      expect(screen.getByRole('button', { name: '+ Novo tópico' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /fixar tópico/i })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /remover tópico/i })).not.toBeInTheDocument()

      fireEvent.click(
        screen.getByRole('button', { name: 'Mutirão de limpeza e preparo dos canteiros' }),
      )
      const detail = screen.getByRole('region', {
        name: 'Tópico Mutirão de limpeza e preparo dos canteiros',
      })
      expect(within(detail).getByRole('button', { name: 'Enviar resposta' })).toBeInTheDocument()
      expect(
        within(detail).queryByRole('button', { name: /remover resposta/i }),
      ).not.toBeInTheDocument()
      expect(
        within(detail).queryByRole('button', { name: /remover tópico/i }),
      ).not.toBeInTheDocument()
    })

    it('permite ao Coordenador criar usuário com permissões personalizadas e aplicá-las no login', () => {
      render(<App />)
      loginAs('coordenador@ufrn.br', 'senha123')

      fireEvent.click(screen.getByRole('button', { name: /equipe/i }))
      expect(
        screen.getByRole('heading', { level: 2, name: 'Equipe e Permissões' }),
      ).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: '+ Novo usuário' }))
      fireEvent.change(screen.getByLabelText('Nome completo'), {
        target: { value: 'Mariana Souza' },
      })
      fireEvent.change(screen.getByLabelText('E-mail'), {
        target: { value: 'mariana@ufrn.br' },
      })
      fireEvent.change(screen.getByLabelText('Senha inicial'), {
        target: { value: 'horta123' },
      })
      fireEvent.click(screen.getByLabelText('Criar e editar canteiros'))
      fireEvent.click(screen.getByRole('button', { name: 'Criar usuário' }))

      expect(screen.getByRole('status')).toHaveTextContent(
        'Usuário "Mariana Souza" criado como Voluntário(a).',
      )

      fireEvent.click(screen.getByRole('button', { name: /sair do sistema/i }))
      loginAs('mariana@ufrn.br', 'horta123')

      expect(screen.getByText('Bom dia, Mariana.')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /equipe/i })).not.toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: /produção/i }))
      expect(screen.getByRole('button', { name: '+ Novo canteiro' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Editar Canteiro 1' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: '+ Novo registro' })).not.toBeInTheDocument()
    })
  })
})
