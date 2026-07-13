"use client"

import { useEffect, useState, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { api, type ClienteDB, type ClientesStats } from "@/lib/api"
import { formatBRL } from "@/lib/utils"
import { Search, UserPlus, X, Pencil, Trash2 } from "lucide-react"

const initials = (name: string) =>
  name.split(" ").slice(0, 2).map((n) => n[0]).join("")

type ClienteForm = {
  nome: string
  telefone: string
  email: string
  data_nascimento: string
  cpf: string
  endereco: string
  observacoes: string
}

const emptyForm = (): ClienteForm => ({
  nome: "", telefone: "", email: "",
  data_nascimento: "", cpf: "", endereco: "", observacoes: "",
})

export function ClientesScreen() {
  const [clientes, setClientes] = useState<ClienteDB[]>([])
  const [stats, setStats] = useState<ClientesStats | null>(null)
  const [busca, setBusca] = useState("")
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<{ open: boolean; id?: number; form: ClienteForm }>({
    open: false, form: emptyForm(),
  })
  const [saving, setSaving] = useState(false)

  const load = useCallback((q?: string) => {
    setLoading(true)
    api.clientes(q)
      .then(r => setClientes(r.clientes))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const reloadStats = () => api.clientesStats().then(setStats).catch(console.error)

  useEffect(() => {
    load()
    reloadStats()
  }, [load])

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value
    setBusca(v)
    const timer = setTimeout(() => load(v), 300)
    return () => clearTimeout(timer)
  }

  function openNew() {
    setModal({ open: true, form: emptyForm() })
  }

  function openEdit(c: ClienteDB) {
    setModal({
      open: true,
      id: c.id,
      form: {
        nome: c.nome ?? "",
        telefone: c.telefone ?? "",
        email: c.email ?? "",
        data_nascimento: c.data_nascimento ?? "",
        cpf: c.cpf ?? "",
        endereco: c.endereco ?? "",
        observacoes: c.observacoes ?? "",
      },
    })
  }

  function closeModal() {
    setModal({ open: false, form: emptyForm() })
  }

  async function handleSave() {
    if (!modal.form.nome.trim()) return
    setSaving(true)
    try {
      if (modal.id) {
        await api.editarCliente(modal.id, modal.form)
      } else {
        await api.criarCliente(modal.form)
      }
      closeModal()
      load(busca || undefined)
      reloadStats()
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Excluir esta cliente?")) return
    try {
      await api.excluirCliente(id)
      load(busca || undefined)
      reloadStats()
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Cards de stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { l: "Total de clientes", v: stats ? String(stats.total) : "…" },
          { l: "Clientes VIP", v: stats ? String(stats.vip) : "…" },
          { l: "Ativas no mês", v: stats ? String(stats.ativas) : "…" },
          { l: "Ticket médio", v: stats ? formatBRL(Number(stats.ticketMedio)) : "…" },
        ].map((s) => (
          <Card key={s.l} className="rounded-3xl border-border/70 bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">{s.l}</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-foreground">{s.v}</p>
          </Card>
        ))}
      </div>

      {/* Tabela de clientes */}
      <Card className="rounded-3xl border-border/70 bg-card p-6 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-lg font-semibold">Clientes</h2>
            <p className="text-sm text-muted-foreground">Gerencie o relacionamento com suas clientes</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar cliente..."
                value={busca}
                onChange={handleSearch}
                className="pl-9 rounded-2xl"
              />
            </div>
            <Button onClick={openNew} className="rounded-2xl gap-2">
              <UserPlus className="h-4 w-4" />
              Nova cliente
            </Button>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Contato</TableHead>
              <TableHead>Data de cadastro</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                  Carregando…
                </TableCell>
              </TableRow>
            ) : clientes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                  {busca ? "Nenhum resultado encontrado." : "Nenhuma cliente cadastrada."}
                </TableCell>
              </TableRow>
            ) : (
              clientes.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">{initials(c.nome)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{c.nome}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p>{c.telefone}</p>
                      <p className="text-muted-foreground">{c.email}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(c.criado_em).toLocaleDateString("pt-BR")}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(c)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(c.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Modal criar / editar */}
      {modal.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}
        >
          <div className="w-full max-w-md rounded-3xl bg-card p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold">
                {modal.id ? "Editar cliente" : "Nova cliente"}
              </h3>
              <button onClick={closeModal} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              <Input
                placeholder="Nome *"
                value={modal.form.nome}
                onChange={e => setModal(m => ({ ...m, form: { ...m.form, nome: e.target.value } }))}
                className="rounded-2xl"
              />
              <Input
                placeholder="Telefone"
                value={modal.form.telefone}
                onChange={e => setModal(m => ({ ...m, form: { ...m.form, telefone: e.target.value } }))}
                className="rounded-2xl"
              />
              <Input
                placeholder="E-mail"
                type="email"
                value={modal.form.email}
                onChange={e => setModal(m => ({ ...m, form: { ...m.form, email: e.target.value } }))}
                className="rounded-2xl"
              />
              <Input
                placeholder="CPF"
                value={modal.form.cpf}
                onChange={e => setModal(m => ({ ...m, form: { ...m.form, cpf: e.target.value } }))}
                className="rounded-2xl"
              />
              <Input
                placeholder="Data de nascimento"
                type="date"
                value={modal.form.data_nascimento}
                onChange={e => setModal(m => ({ ...m, form: { ...m.form, data_nascimento: e.target.value } }))}
                className="rounded-2xl"
              />
              <Input
                placeholder="Endereço"
                value={modal.form.endereco}
                onChange={e => setModal(m => ({ ...m, form: { ...m.form, endereco: e.target.value } }))}
                className="rounded-2xl"
              />
              <Input
                placeholder="Observações"
                value={modal.form.observacoes}
                onChange={e => setModal(m => ({ ...m, form: { ...m.form, observacoes: e.target.value } }))}
                className="rounded-2xl"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={closeModal} className="rounded-2xl">
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving || !modal.form.nome.trim()}
                className="rounded-2xl"
              >
                {saving ? "Salvando…" : modal.id ? "Salvar" : "Criar"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
