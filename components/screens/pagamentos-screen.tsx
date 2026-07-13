"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/status-badge"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { api, type PagamentoDB, type VendasStats, type ClienteDB } from "@/lib/api"
import { formatBRL } from "@/lib/utils"
import { Plus, CreditCard, Smartphone, Banknote, Gift, X, ShoppingCart } from "lucide-react"

const methodIcon: Record<string, React.ElementType> = {
  cartao: CreditCard, cartão: CreditCard, credito: CreditCard, debito: CreditCard,
  pix: Smartphone,
  dinheiro: Banknote,
  pacote: Gift,
}

function getMethodIcon(method: string) {
  const key = (method || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
  return methodIcon[key] || CreditCard
}

type VendaItem = {
  tempId: string
  tipo: "servico" | "produto"
  id: number
  nome: string
  preco_unitario: number
  quantidade: number
}

type ServicoLista = { id: number; nome: string; preco: number; duracao_min: number }
type ProdutoLista = { id: number; nome: string; preco: number; estoque_atual: number; unidade: string }

const initModal = () => ({
  open: false,
  loading: false,
  profissional_id: null as number | null,
  cliente_id: "",
  itens: [] as VendaItem[],
  forma: "pix",
  desconto: "",
  observacoes: "",
  clientes: [] as ClienteDB[],
  servList: [] as ServicoLista[],
  prodList: [] as ProdutoLista[],
  addTipo: "servico" as "servico" | "produto",
  addId: "",
  addQtd: "1",
})

export function PagamentosScreen() {
  const [pagamentos, setPagamentos] = useState<PagamentoDB[]>([])
  const [stats, setStats] = useState<VendasStats | null>(null)
  const [pagLoading, setPagLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [modal, setModal] = useState(initModal)

  useEffect(() => {
    api.pagamentos()
      .then(setPagamentos)
      .catch(console.error)
      .finally(() => setPagLoading(false))
    api.vendasStats().then(setStats).catch(console.error)
  }, [])

  const vendaTotal = modal.itens.reduce((s, it) => s + it.preco_unitario * it.quantidade, 0)
  const desconto = parseFloat(modal.desconto.replace(",", ".")) || 0
  const totalLiquido = Math.max(0, vendaTotal - desconto)

  async function openModal() {
    setModal(m => ({ ...m, open: true, loading: true }))
    try {
      const [me, cl, sv, pr] = await Promise.all([
        api.me(),
        api.clientes(),
        api.servicosLista(),
        api.produtosLista(),
      ])
      setModal(m => ({
        ...m,
        loading: false,
        profissional_id: me.user.id,
        clientes: cl.clientes,
        servList: sv,
        prodList: pr,
      }))
    } catch (e) {
      console.error(e)
      setModal(m => ({ ...m, loading: false }))
    }
  }

  function closeModal() { setModal(initModal()) }

  function handleAddItem() {
    const id = parseInt(modal.addId)
    if (!id) return
    const list: Array<{ id: number; nome: string; preco: number }> =
      modal.addTipo === "servico" ? modal.servList : modal.prodList
    const found = list.find(i => i.id === id)
    if (!found) return
    const qtd = Math.max(1, parseInt(modal.addQtd) || 1)
    const item: VendaItem = {
      tempId: `${Date.now()}-${Math.random()}`,
      tipo: modal.addTipo,
      id: found.id,
      nome: found.nome,
      preco_unitario: found.preco,
      quantidade: qtd,
    }
    setModal(m => ({ ...m, itens: [...m.itens, item], addId: "", addQtd: "1" }))
  }

  function handleRemoveItem(tempId: string) {
    setModal(m => ({ ...m, itens: m.itens.filter(it => it.tempId !== tempId) }))
  }

  async function handleSave() {
    if (modal.itens.length === 0 || !modal.profissional_id) return
    setSaving(true)
    try {
      const itensPayload = modal.itens.map(it => ({
        tipo: it.tipo,
        id: it.id,
        quantidade: it.quantidade,
        preco_unitario: it.preco_unitario,
        subtotal: it.quantidade * it.preco_unitario,
        tempId: it.tempId,
      }))
      const result = await api.criarVenda({
        profissional_id: modal.profissional_id,
        cliente_id: modal.cliente_id ? parseInt(modal.cliente_id) : null,
        desconto,
        observacoes: modal.observacoes || null,
        itens: JSON.stringify(itensPayload),
        pagamentos: JSON.stringify([{ forma: modal.forma, valor: totalLiquido, parcelas: 1 }]),
      })
      if (!result.success) {
        alert(result.error || "Erro ao registrar venda.")
        return
      }
      closeModal()
      setPagLoading(true)
      api.pagamentos().then(setPagamentos).catch(console.error).finally(() => setPagLoading(false))
      api.vendasStats().then(setStats).catch(console.error)
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  const addList: Array<{ id: number; nome: string; preco: number }> =
    modal.addTipo === "servico" ? modal.servList : modal.prodList

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { l: "Recebido no mês", v: stats ? formatBRL(Number(stats.recebidoMes)) : "…" },
          { l: "A receber", v: stats ? formatBRL(Number(stats.aReceber)) : "…" },
          { l: "Pagamentos hoje", v: stats ? String(stats.pagamentosHoje) : "…" },
          { l: "Transações (período)", v: pagamentos.length.toString() },
        ].map((s) => (
          <Card key={s.l} className="rounded-3xl border-border/70 bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">{s.l}</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-foreground">{s.v}</p>
          </Card>
        ))}
      </div>

      <Card className="rounded-3xl border-border/70 bg-card p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg font-semibold text-foreground">Transações</h2>
            <p className="text-sm text-muted-foreground">Histórico de pagamentos do mês</p>
          </div>
          <Button onClick={openModal} className="rounded-2xl gap-2">
            <Plus className="h-4 w-4" />
            Nova venda
          </Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead>Cliente</TableHead>
                <TableHead className="hidden md:table-cell">Descrição</TableHead>
                <TableHead>Método</TableHead>
                <TableHead className="hidden sm:table-cell">Data</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground text-sm py-8">
                    Carregando…
                  </TableCell>
                </TableRow>
              ) : pagamentos.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground text-sm py-8">
                    Nenhuma transação registrada no período.
                  </TableCell>
                </TableRow>
              ) : pagamentos.map((p) => {
                const Icon = getMethodIcon(p.method)
                const statusLabel =
                  p.status === "fechada" ? "Pago"
                  : p.status === "cancelada" ? "Cancelado"
                  : "Pendente"
                return (
                  <TableRow key={p.id} className="border-border/70">
                    <TableCell className="font-medium text-foreground">{p.cliente || "—"}</TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{p.descricao || "—"}</TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Icon className="h-4 w-4" />
                        {p.method}
                      </span>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">
                      {p.date ? new Date(p.date).toLocaleDateString("pt-BR") : "—"}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">{formatBRL(Number(p.amount))}</TableCell>
                    <TableCell><StatusBadge status={statusLabel} /></TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Modal nova venda */}
      {modal.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={e => { if (e.target === e.currentTarget) closeModal() }}
        >
          <div className="w-full max-w-lg rounded-3xl bg-card p-6 shadow-xl overflow-y-auto max-h-[90vh]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Nova venda
              </h3>
              <button onClick={closeModal} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            {modal.loading ? (
              <p className="text-center text-sm text-muted-foreground py-8">Carregando…</p>
            ) : (
              <>
                {/* Cliente */}
                <div className="mb-4">
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Cliente</label>
                  <select
                    value={modal.cliente_id}
                    onChange={e => setModal(m => ({ ...m, cliente_id: e.target.value }))}
                    className="w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Sem cliente</option>
                    {modal.clientes.map(c => (
                      <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                  </select>
                </div>

                {/* Adicionar item */}
                <div className="mb-3">
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Adicionar item</label>
                  <div className="flex gap-2">
                    <select
                      value={modal.addTipo}
                      onChange={e => setModal(m => ({
                        ...m,
                        addTipo: e.target.value as "servico" | "produto",
                        addId: "",
                      }))}
                      className="rounded-2xl border border-input bg-background px-2 py-2 text-sm"
                    >
                      <option value="servico">Serviço</option>
                      <option value="produto">Produto</option>
                    </select>
                    <select
                      value={modal.addId}
                      onChange={e => setModal(m => ({ ...m, addId: e.target.value }))}
                      className="flex-1 rounded-2xl border border-input bg-background px-2 py-2 text-sm"
                    >
                      <option value="">Selecionar…</option>
                      {addList.map(i => (
                        <option key={i.id} value={i.id}>{i.nome} — {formatBRL(i.preco)}</option>
                      ))}
                    </select>
                    <Input
                      type="number"
                      min="1"
                      value={modal.addQtd}
                      onChange={e => setModal(m => ({ ...m, addQtd: e.target.value }))}
                      className="w-16 rounded-2xl text-center"
                    />
                    <Button
                      size="sm"
                      onClick={handleAddItem}
                      className="rounded-2xl px-3"
                      disabled={!modal.addId}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Itens adicionados */}
                {modal.itens.length > 0 && (
                  <div className="mb-4 rounded-2xl border border-border/70 overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-muted/30 text-left text-muted-foreground">
                          <th className="px-3 py-2 font-medium">Item</th>
                          <th className="px-3 py-2 font-medium text-center">Qtd</th>
                          <th className="px-3 py-2 font-medium text-right">Subtotal</th>
                          <th className="px-3 py-2" />
                        </tr>
                      </thead>
                      <tbody>
                        {modal.itens.map(it => (
                          <tr key={it.tempId} className="border-t border-border/70">
                            <td className="px-3 py-2">{it.nome}</td>
                            <td className="px-3 py-2 text-center">{it.quantidade}</td>
                            <td className="px-3 py-2 text-right">
                              {formatBRL(it.quantidade * it.preco_unitario)}
                            </td>
                            <td className="px-3 py-2">
                              <button
                                onClick={() => handleRemoveItem(it.tempId)}
                                className="text-muted-foreground hover:text-destructive"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Pagamento */}
                <div className="mb-4 flex gap-3">
                  <div className="flex-1">
                    <label className="mb-1.5 block text-sm font-medium text-foreground">Forma de pagamento</label>
                    <select
                      value={modal.forma}
                      onChange={e => setModal(m => ({ ...m, forma: e.target.value }))}
                      className="w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="pix">Pix</option>
                      <option value="dinheiro">Dinheiro</option>
                      <option value="credito">Cartão de crédito</option>
                      <option value="debito">Cartão de débito</option>
                    </select>
                  </div>
                  <div className="w-28">
                    <label className="mb-1.5 block text-sm font-medium text-foreground">Desconto (R$)</label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0,00"
                      value={modal.desconto}
                      onChange={e => setModal(m => ({ ...m, desconto: e.target.value }))}
                      className="rounded-2xl"
                    />
                  </div>
                </div>

                {/* Total */}
                <div className="mb-5 flex items-center justify-between rounded-2xl bg-muted/30 px-4 py-3">
                  <span className="text-sm font-medium text-foreground">Total</span>
                  <span className="font-serif text-xl font-semibold text-primary">
                    {formatBRL(totalLiquido)}
                  </span>
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={closeModal} className="rounded-2xl">Cancelar</Button>
                  <Button
                    onClick={handleSave}
                    disabled={saving || modal.itens.length === 0}
                    className="rounded-2xl gap-2"
                  >
                    {saving ? "Registrando…" : "Registrar venda"}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
