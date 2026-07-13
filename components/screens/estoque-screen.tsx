"use client"

import { useEffect, useState, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { api, type ProdutoDB, type CategoriaProduto } from "@/lib/api"
import { formatBRL } from "@/lib/utils"
import { Search, PackagePlus, AlertTriangle, Pencil, X } from "lucide-react"

type ProdutoForm = {
  nome: string; marca: string; categoria_id: string
  preco_venda: string; estoque_minimo: string; unidade: string; estoque_inicial: string
}
const emptyForm = (): ProdutoForm => ({
  nome: "", marca: "", categoria_id: "",
  preco_venda: "", estoque_minimo: "0", unidade: "un", estoque_inicial: "0",
})

export function EstoqueScreen() {
  const [produtos, setProdutos] = useState<ProdutoDB[]>([])
  const [categorias, setCategorias] = useState<CategoriaProduto[]>([])
  const [busca, setBusca] = useState("")
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<{ open: boolean; id?: number; form: ProdutoForm }>({
    open: false, form: emptyForm(),
  })
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    api.produtos()
      .then(r => { setProdutos(r.produtos); setCategorias(r.categorias) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = produtos.filter(p =>
    p.nome.toLowerCase().includes(busca.toLowerCase()) ||
    (p.categoria || "").toLowerCase().includes(busca.toLowerCase())
  )
  const lowStock = produtos.filter(p => Number(p.estoque_atual) <= Number(p.estoque_minimo))
  const valorTotal = produtos.reduce((s, p) => s + Number(p.preco_venda) * Number(p.estoque_atual), 0)

  function openNew() { setModal({ open: true, form: emptyForm() }) }

  function openEdit(p: ProdutoDB) {
    setModal({
      open: true,
      id: p.id,
      form: {
        nome: p.nome ?? "",
        marca: p.marca ?? "",
        categoria_id: p.categoria_id ? String(p.categoria_id) : "",
        preco_venda: String(p.preco_venda ?? ""),
        estoque_minimo: String(p.estoque_minimo ?? 0),
        unidade: p.unidade ?? "un",
        estoque_inicial: "0",
      },
    })
  }

  function closeModal() { setModal({ open: false, form: emptyForm() }) }

  async function handleSave() {
    if (!modal.form.nome.trim()) return
    setSaving(true)
    try {
      const base = {
        nome: modal.form.nome.trim(),
        marca: modal.form.marca.trim() || undefined,
        categoria_id: modal.form.categoria_id ? Number(modal.form.categoria_id) : undefined,
        preco_venda: parseFloat(modal.form.preco_venda.replace(",", ".")) || 0,
        estoque_minimo: parseFloat(modal.form.estoque_minimo) || 0,
        unidade: modal.form.unidade.trim() || "un",
      }
      if (modal.id) {
        await api.editarProduto(modal.id, base)
      } else {
        await api.criarProduto({
          ...base,
          estoque_inicial: parseFloat(modal.form.estoque_inicial) || 0,
        })
      }
      closeModal()
      load()
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { l: "Itens em estoque", v: produtos.reduce((s, p) => s + Number(p.estoque_atual), 0).toString() },
          { l: "Produtos cadastrados", v: produtos.length.toString() },
          { l: "Estoque baixo", v: lowStock.length.toString() },
          { l: "Valor em estoque", v: formatBRL(valorTotal) },
        ].map((s) => (
          <Card key={s.l} className="rounded-3xl border-border/70 bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">{s.l}</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-foreground">{s.v || "…"}</p>
          </Card>
        ))}
      </div>

      {lowStock.length > 0 && (
        <Card className="flex items-center gap-3 rounded-3xl border-destructive/30 bg-destructive/5 p-4 shadow-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <p className="text-sm text-foreground">
            <span className="font-medium">{lowStock.length} produtos</span> estão abaixo do estoque mínimo e precisam de reposição.
          </p>
        </Card>
      )}

      <Card className="rounded-3xl border-border/70 bg-card p-6 shadow-sm">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-lg font-semibold text-foreground">Estoque de Produtos</h2>
            <p className="text-sm text-muted-foreground">Controle de inventário</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar produto..."
                className="w-48 rounded-2xl pl-9"
                value={busca}
                onChange={e => setBusca(e.target.value)}
              />
            </div>
            <Button onClick={openNew} className="rounded-2xl gap-2">
              <PackagePlus className="h-4 w-4" />
              Adicionar
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead>Produto</TableHead>
                <TableHead className="hidden md:table-cell">Marca</TableHead>
                <TableHead className="hidden md:table-cell">Categoria</TableHead>
                <TableHead className="w-48">Nível de estoque</TableHead>
                <TableHead>Preço</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground text-sm py-8">
                    Carregando…
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground text-sm py-8">
                    {busca ? "Nenhum produto encontrado." : "Nenhum produto cadastrado."}
                  </TableCell>
                </TableRow>
              ) : filtered.map((p) => {
                const atual = Number(p.estoque_atual)
                const minimo = Number(p.estoque_minimo)
                const pct = Math.min(100, Math.round((atual / (minimo * 2 || 1)) * 100))
                const low = atual <= minimo
                return (
                  <TableRow key={p.id} className="border-border/70">
                    <TableCell className="font-medium text-foreground">{p.nome}</TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{p.marca || "—"}</TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{p.categoria || "—"}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={pct} className="h-2 w-24" />
                        <span className={`text-xs font-medium ${low ? "text-destructive" : "text-muted-foreground"}`}>
                          {atual} {p.unidade}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-foreground">{formatBRL(Number(p.preco_venda))}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(p)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </Card>

      {modal.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={e => { if (e.target === e.currentTarget) closeModal() }}
        >
          <div className="w-full max-w-md rounded-3xl bg-card p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold">
                {modal.id ? "Editar produto" : "Novo produto"}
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
                placeholder="Marca"
                value={modal.form.marca}
                onChange={e => setModal(m => ({ ...m, form: { ...m.form, marca: e.target.value } }))}
                className="rounded-2xl"
              />
              <Select
                value={modal.form.categoria_id}
                onValueChange={(v) => setModal(m => ({ ...m, form: { ...m.form, categoria_id: v ?? "" } }))}
              >
                <SelectTrigger className="w-full rounded-2xl">
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  {categorias.map(c => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="Preço de venda (R$) *"
                type="number"
                step="0.01"
                min="0"
                value={modal.form.preco_venda}
                onChange={e => setModal(m => ({ ...m, form: { ...m.form, preco_venda: e.target.value } }))}
                className="rounded-2xl"
              />
              <Input
                placeholder="Estoque mínimo"
                type="number"
                min="0"
                value={modal.form.estoque_minimo}
                onChange={e => setModal(m => ({ ...m, form: { ...m.form, estoque_minimo: e.target.value } }))}
                className="rounded-2xl"
              />
              {!modal.id && (
                <Input
                  placeholder="Quantidade em estoque (inicial)"
                  type="number"
                  min="0"
                  value={modal.form.estoque_inicial}
                  onChange={e => setModal(m => ({ ...m, form: { ...m.form, estoque_inicial: e.target.value } }))}
                  className="rounded-2xl"
                />
              )}
              <Input
                placeholder="Unidade (un, ml, g…)"
                value={modal.form.unidade}
                onChange={e => setModal(m => ({ ...m, form: { ...m.form, unidade: e.target.value } }))}
                className="rounded-2xl"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={closeModal} className="rounded-2xl">Cancelar</Button>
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
