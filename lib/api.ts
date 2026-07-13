const BASE = '/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (res.status === 401) {
    window.location.href = '/login'
    throw new Error('Não autenticado')
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Erro ${res.status}`)
  }
  return res.json()
}

export const api = {
  // Auth
  me: () => request<{ user: User }>('/auth/me'),
  login: (usuario: string, senha: string) =>
    request<{ ok: boolean; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ usuario, senha }),
    }),
  logout: () => request('/auth/logout', { method: 'POST' }),

  // Dashboard
  dashboard: () => request<DashboardData>('/dashboard'),

  // Clientes
  clientes: (busca?: string) =>
    request<{ clientes: ClienteDB[] }>(`/clientes${busca ? `?busca=${encodeURIComponent(busca)}` : ''}`),
  clientesStats: () => request<ClientesStats>('/clientes/stats'),
  criarCliente: (data: Omit<ClienteDB, 'id' | 'criado_em'>) =>
    request<{ ok: boolean }>('/clientes', { method: 'POST', body: JSON.stringify(data) }),
  editarCliente: (id: number, data: Partial<Omit<ClienteDB, 'id' | 'criado_em'>>) =>
    request<{ ok: boolean }>(`/clientes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  excluirCliente: (id: number) =>
    request<{ ok: boolean }>(`/clientes/${id}`, { method: 'DELETE' }),

  // Serviços CRUD
  criarServico: (data: { nome: string; duracao_min: number; preco: number }) =>
    request<{ ok: boolean }>('/servicos', { method: 'POST', body: JSON.stringify(data) }),
  editarServico: (id: number, data: { nome: string; duracao_min: number; preco: number }) =>
    request<{ ok: boolean }>(`/servicos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  excluirServico: (id: number) =>
    request<{ ok: boolean }>(`/servicos/${id}`, { method: 'DELETE' }),

  // Produtos CRUD
  criarProduto: (data: { nome: string; marca?: string; categoria_id?: number; preco_venda: number; estoque_minimo: number; unidade: string; estoque_inicial?: number }) =>
    request<{ ok: boolean }>('/produtos', { method: 'POST', body: JSON.stringify(data) }),
  editarProduto: (id: number, data: Partial<{ nome: string; marca: string; categoria_id: number; preco_venda: number; estoque_minimo: number; unidade: string }>) =>
    request<{ ok: boolean }>(`/produtos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  excluirProduto: (id: number) =>
    request<{ ok: boolean }>(`/produtos/${id}`, { method: 'DELETE' }),

  // Vendas
  criarVenda: (data: unknown) =>
    request<{ success: boolean; id?: number; error?: string }>('/vendas', { method: 'POST', body: JSON.stringify(data) }),

  // Listas para seletores
  servicosLista: () =>
    request<Array<{ id: number; nome: string; preco: number; duracao_min: number }>>('/servicos/lista'),
  produtosLista: () =>
    request<Array<{ id: number; nome: string; preco: number; estoque_atual: number; unidade: string }>>('/produtos/lista'),

  // Agendamentos
  agendamentos: (data?: string) =>
    request<{ agendamentos: AgendamentoDB[]; profissionais: Prof[] }>(`/agendamentos${data ? `?data=${data}` : ''}`),
  agendamentosStats: () => request<AgendaStats>('/agendamentos/stats'),

  // Serviços
  servicos: () => request<{ servicos: ServicoDB[] }>('/servicos'),

  // Produtos / Estoque
  produtos: () => request<{ produtos: ProdutoDB[]; categorias: CategoriaProduto[] }>('/produtos'),

  // Vendas / Pagamentos
  vendas: (de?: string, ate?: string) =>
    request<{ vendas: VendaDB[]; totalGeral: number }>(`/vendas${de ? `?de=${de}&ate=${ate}` : ''}`),
  vendasStats: () => request<VendasStats>('/vendas/stats'),
  pagamentos: () => request<PagamentoDB[]>('/vendas/pagamentos'),
}

// ─── Tipos retornados pela API ───────────────────────────────────────────────

export type User = {
  id: number
  nome: string
  usuario: string
  email: string
  perfil: string
}

export type DashboardData = {
  stats: {
    agendHoje: number
    vendasHoje: number
    vendasHojeQtd: number
    clientesTotal: number
    estoqueBaixo: number
    vendasMes: number
  }
  proximosAg: ProximoAg[]
}

export type ProximoAg = {
  id: number
  cliente: string
  telefone: string
  profissional: string
  data_hora_inicio: string
  status: string
  servicos: string
}

export type ClienteDB = {
  id: number
  nome: string
  telefone: string
  email: string
  data_nascimento: string | null
  cpf: string | null
  endereco: string | null
  observacoes: string | null
  criado_em: string
}

export type ClientesStats = {
  total: number
  vip: number
  ativas: number
  ticketMedio: number
}

export type AgendamentoDB = {
  id: number
  cliente: string
  telefone: string
  profissional: string
  data_hora_inicio: string
  data_hora_fim: string
  status: string
  servicos: string
  valor_total: number
}

export type AgendaStats = {
  hoje: number
  confirmados: number
  pendentes: number
}

export type Prof = { id: number; nome: string }

export type ServicoDB = {
  id: number
  nome: string
  categoria: string | null
  duracao_min: number
  preco: number
  ativo: number
}

export type ProdutoDB = {
  id: number
  nome: string
  marca: string | null
  categoria_id: number | null
  categoria: string | null
  estoque_atual: number
  estoque_minimo: number
  preco_venda: number
  unidade: string
}

export type CategoriaProduto = {
  id: number
  nome: string
}

export type VendaDB = {
  id: number
  data_hora: string
  total: number
  status: string
  cliente: string
  profissional: string
  itens: string
}

export type VendasStats = {
  recebidoMes: number
  aReceber: number
  pagamentosHoje: number
}

export type PagamentoDB = {
  id: number
  cliente: string
  descricao: string
  method: string
  date: string
  amount: number
  status: string
}
