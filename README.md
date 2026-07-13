# AC Studio Nitopi — Frontend

> 📌 **Este é um repositório de portfólio (código-fonte apenas, sem deploy ao vivo).**
> Mostra a implementação real de um sistema de gestão para estúdio de estética que
> desenvolvi e mantenho em produção. O ambiente de produção real roda em
> infraestrutura privada, separada deste repositório.

Interface em Next.js (App Router) + Tailwind CSS + shadcn/ui.
Consome uma API REST em Express + PostgreSQL — código em
[`nitopi-api-showcase`](https://github.com/macedodoti/nitopi-api-showcase).

---

## Pré-requisitos

- Node.js 18+
- API backend rodando em `http://localhost:3002`

---

## Setup

### 1. Instalar dependências

```bash
npm install
```

### 2. Variáveis de ambiente (opcional)

Só necessário se a API rodar em endereço diferente de `http://localhost:3002`:

```bash
cp .env.local.example .env.local
```

Defina `API_URL` (server-side; **sem** prefixo `NEXT_PUBLIC_` para não expor a URL
no bundle do cliente).

---

## Executar

### Desenvolvimento

```bash
npm run dev
```

Acesse **http://localhost:3000**

### Build de produção

```bash
npm run build
npm start
```

---

## Rodar junto com a API (PM2)

Não execute diretamente daqui — use o `ecosystem.config.js` que está na raiz da API:

```bash
cd ../api   # caminho do backend na estrutura ac-studio/apps/
pm2 start ecosystem.config.js
```

Isso sobe os dois processos de uma vez.

---

## Estrutura

```
├── app/
│   ├── layout.tsx          # Root layout (fonts, metadata)
│   ├── page.tsx            # Página principal (autenticado)
│   └── login/
│       └── page.tsx        # Tela de login
├── components/
│   ├── sidebar.tsx         # Menu lateral + logout
│   ├── topbar.tsx          # Header com título e botão mobile
│   ├── kpi-card.tsx        # Card de KPI do dashboard
│   ├── status-badge.tsx    # Badge colorido de status
│   ├── screens/            # Uma tela por módulo
│   │   ├── dashboard-screen.tsx
│   │   ├── agenda-screen.tsx
│   │   ├── clientes-screen.tsx
│   │   ├── servicos-screen.tsx
│   │   ├── estoque-screen.tsx
│   │   └── pagamentos-screen.tsx
│   └── ui/                 # Componentes shadcn/ui
├── lib/
│   ├── api.ts              # Fetch wrapper + todas as chamadas à API
│   └── utils.ts            # cn(), formatBRL()
├── app/api/[...path]/      # Route Handler que faz proxy de /api/* → API_URL
├── next.config.mjs         # Config + headers de segurança
└── .env.local.example
```

---

## Como funciona a autenticação

O front faz proxy de `/api/*` para a API Express através de um **Route Handler**
(`app/api/[...path]/route.ts`), que encaminha o cookie de sessão e o `Set-Cookie`
de volta — isso evita bloqueio de cookies cross-origin.  
A sessão é mantida pelo cookie `connect.sid`, que trafega automaticamente nas requisições.  
Ao acessar qualquer rota protegida sem sessão, `api.me()` retorna 401 e o app redireciona para `/login`.

> Headers de segurança (clickjacking, MIME-sniffing, HSTS etc.) são aplicados a
> todas as rotas em `next.config.mjs`.

---

## Autor

**Leandro Godoy Macedo**
[LinkedIn](https://linkedin.com/in/leandro-macedo-dba)

Copyright (c) 2026 Leandro Godoy Macedo. Todos os direitos reservados. Ver [LICENSE](LICENSE).
