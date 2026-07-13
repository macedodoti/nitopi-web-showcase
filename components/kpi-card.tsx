import { Card } from "@/components/ui/card"
import { LucideIcon } from "lucide-react"

type Props = {
  label: string
  value: string
  delta?: string
  trend?: "up" | "down"
  icon: LucideIcon
}

export function KpiCard({ label, value, delta, trend = "up", icon: Icon }: Props) {
  return (
    <Card className="rounded-3xl border-border/70 bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-2 font-serif text-2xl font-semibold text-foreground">{value}</p>
      {delta && (
        <p className={`mt-1 text-xs font-medium ${trend === "up" ? "text-green-600" : "text-red-500"}`}>
          {trend === "up" ? "↑" : "↓"} {delta}
        </p>
      )}
    </Card>
  )
}
