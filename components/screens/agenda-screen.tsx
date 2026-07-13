"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/status-badge"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { api, type AgendamentoDB, type AgendaStats } from "@/lib/api"
import { formatBRL } from "@/lib/utils"
import { Plus, Clock } from "lucide-react"

const STATUS_LABELS: Record<string, string> = {
  agendado: "Pendente",
  confirmado: "Confirmado",
  realizado: "Concluído",
  cancelado: "Cancelado",
  faltou: "Faltou",
}

const FILTERS = ["Todos", "Pendente", "Confirmado", "Concluído", "Cancelado"]

export function AgendaScreen() {
  const [agendamentos, setAgendamentos] = useState<AgendamentoDB[]>([])
  const [stats, setStats] = useState<AgendaStats | null>(null)
  const [filter, setFilter] = useState("Todos")
  const [data, setData] = useState(new Date().toISOString().split("T")[0])

  useEffect(() => {
    api.agendamentos(data).then(r => setAgendamentos(r.agendamentos)).catch(console.error)
    api.agendamentosStats().then(setStats).catch(console.error)
  }, [data])

  const rows = agendamentos.filter(a => {
    if (filter === "Todos") return true
    return STATUS_LABELS[a.status] === filter
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { l: "Hoje", v: stats ? String(stats.hoje) : "…" },
          { l: "Confirmados", v: stats ? String(stats.confirmados) : "…" },
          { l: "Pendentes", v: stats ? String(stats.pendentes) : "…" },
          { l: "Data", v: new Date(data + "T12:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }) },
        ].map((s) => (
          <Card key={s.l} className="rounded-3xl border-border/70 bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">{s.l}</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-foreground">{s.v}</p>
          </Card>
        ))}
      </div>

      <Card className="rounded-3xl border-border/70 bg-card p-6 shadow-sm">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  filter === f
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-accent"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={data}
              onChange={e => setData(e.target.value)}
              className="rounded-2xl border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
            <Button className="rounded-2xl">
              <Plus className="h-4 w-4" />
              Agendar
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead>Horário</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Serviço</TableHead>
                <TableHead className="hidden md:table-cell">Profissional</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground text-sm py-8">
                    Nenhum agendamento para esta data.
                  </TableCell>
                </TableRow>
              )}
              {rows.map((a) => {
                const hora = new Date(a.data_hora_inicio).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
                return (
                  <TableRow key={a.id} className="border-border/70">
                    <TableCell>
                      <span className="flex items-center gap-1.5 font-medium text-foreground">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        {hora}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium text-foreground">{a.cliente}</TableCell>
                    <TableCell className="text-muted-foreground">{a.servicos || "—"}</TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{a.profissional}</TableCell>
                    <TableCell className="font-medium text-foreground">{formatBRL(Number(a.valor_total))}</TableCell>
                    <TableCell><StatusBadge status={STATUS_LABELS[a.status] || a.status} /></TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  )
}
