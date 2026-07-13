"use client"

import { useEffect, useState } from "react"
import { KpiCard } from "@/components/kpi-card"
import { Card } from "@/components/ui/card"
import { StatusBadge } from "@/components/status-badge"
import { CalendarHeart, DollarSign, Users, PackageOpen, Clock } from "lucide-react"
import { api, type DashboardData } from "@/lib/api"
import { formatBRL } from "@/lib/utils"

export function DashboardScreen() {
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    api.dashboard().then(setData).catch(console.error)
  }, [])

  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground text-sm">
        Carregando…
      </div>
    )
  }

  const { stats, proximosAg } = data

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Faturamento do mês" value={formatBRL(Number(stats.vendasMes))} icon={DollarSign} />
        <KpiCard label="Agendamentos hoje" value={String(stats.agendHoje)} icon={CalendarHeart} />
        <KpiCard label="Total de clientes" value={String(stats.clientesTotal)} icon={Users} />
        <KpiCard label="Estoque baixo" value={String(stats.estoqueBaixo)} icon={PackageOpen} />
      </div>

      <Card className="rounded-3xl border-border/70 bg-card p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg font-semibold text-foreground">Próximos agendamentos</h2>
            <p className="text-sm text-muted-foreground">{proximosAg.length} aguardando atendimento</p>
          </div>
          <span className="font-serif text-xl font-semibold text-primary">
            {formatBRL(Number(stats.vendasHoje))} hoje
          </span>
        </div>
        <div className="flex flex-col gap-3">
          {proximosAg.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhum agendamento pendente.</p>
          )}
          {proximosAg.map((a) => {
            const hora = new Date(a.data_hora_inicio).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
            return (
              <div
                key={a.id}
                className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/60 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-16 flex-col items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Clock className="mb-0.5 h-3.5 w-3.5" />
                    <span className="text-xs font-semibold">{hora}</span>
                  </span>
                  <div>
                    <p className="font-medium text-foreground">{a.cliente}</p>
                    <p className="text-sm text-muted-foreground">{a.servicos}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 pl-[3.75rem] sm:pl-0">
                  <span className="text-sm text-muted-foreground">{a.profissional}</span>
                  <StatusBadge status={a.status} />
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
