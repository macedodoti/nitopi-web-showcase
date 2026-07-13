"use client"

import { useEffect, useState, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/status-badge"
import { api, type ServicoDB } from "@/lib/api"
import { formatBRL } from "@/lib/utils"
import { Plus, Sparkles, Clock, Pencil, Trash2, X } from "lucide-react"

type ServicoForm = { nome: string; duracao_min: string; preco: string }
const emptyForm = (): ServicoForm => ({ nome: "", duracao_min: "60", preco: "" })

export function ServicosScreen() {
  const [servicos, setServicos] = useState<ServicoDB[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<{ open: boolean; id?: number; form: ServicoForm }>({
    open: false, form: emptyForm(),
  })
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    api.servicos()
      .then(r => setServicos(r.servicos))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  function openNew() { setModal({ open: true, form: emptyForm() }) }

  function openEdit(s: ServicoDB) {
    setModal({
      open: true,
      id: s.id,
      form: {
        nome: s.nome ?? "",
        duracao_min: String(s.duracao_min ?? 60),
        preco: String(s.preco ?? ""),
      },
    })
  }

  function closeModal() { setModal({ open: false, form: emptyForm() }) }

  async function handleSave() {
    if (!modal.form.nome.trim()) return
    setSaving(true)
    try {
      const data = {
        nome: modal.form.nome.trim(),
        duracao_min: parseInt(modal.form.duracao_min) || 60,
        preco: parseFloat(modal.form.preco.replace(",", ".")) || 0,
      }
      if (modal.id) {
        await api.editarServico(modal.id, data)
      } else {
        await api.criarServico(data)
      }
      closeModal()
      load()
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Excluir este serviço?")) return
    try {
      await api.excluirServico(id)
      load()
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-lg font-semibold text-foreground">Serviços &amp; Tratamentos</h2>
          <p className="text-sm text-muted-foreground">Catálogo de procedimentos do estúdio</p>
        </div>
        <Button onClick={openNew} className="rounded-2xl self-start gap-2">
          <Plus className="h-4 w-4" />
          Novo serviço
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground py-8 text-center">Carregando…</p>
      ) : servicos.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">Nenhum serviço cadastrado.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {servicos.map((s) => (
            <Card
              key={s.id}
              className="flex flex-col gap-4 rounded-3xl border-border/70 bg-card p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                  <Sparkles className="h-5 w-5" />
                </span>
                <StatusBadge status={s.ativo ? "Ativo" : "Pausado"} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-foreground">{s.nome}</h3>
                <p className="text-sm text-muted-foreground">{s.categoria || "Sem categoria"}</p>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {s.duracao_min} min
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-border/70 pt-4">
                <span className="font-serif text-xl font-semibold text-primary">{formatBRL(Number(s.preco))}</span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" className="rounded-xl" onClick={() => openEdit(s)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="rounded-xl" onClick={() => handleDelete(s.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {modal.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={e => { if (e.target === e.currentTarget) closeModal() }}
        >
          <div className="w-full max-w-md rounded-3xl bg-card p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold">
                {modal.id ? "Editar serviço" : "Novo serviço"}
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
                placeholder="Duração (minutos)"
                type="number"
                min="1"
                value={modal.form.duracao_min}
                onChange={e => setModal(m => ({ ...m, form: { ...m.form, duracao_min: e.target.value } }))}
                className="rounded-2xl"
              />
              <Input
                placeholder="Preço (R$) *"
                type="number"
                step="0.01"
                min="0"
                value={modal.form.preco}
                onChange={e => setModal(m => ({ ...m, form: { ...m.form, preco: e.target.value } }))}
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
