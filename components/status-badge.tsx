import { cn } from "@/lib/utils"

const styles: Record<string, string> = {
  // agendamentos
  confirmado: "bg-green-100 text-green-800",
  agendado:   "bg-yellow-100 text-yellow-800",
  realizado:  "bg-gray-100 text-gray-600",
  cancelado:  "bg-red-100 text-red-700",
  faltou:     "bg-orange-100 text-orange-700",
  // labels em pt
  Confirmado: "bg-green-100 text-green-800",
  Pendente:   "bg-yellow-100 text-yellow-800",
  "Concluído":"bg-gray-100 text-gray-600",
  Cancelado:  "bg-red-100 text-red-700",
  Faltou:     "bg-orange-100 text-orange-700",
  // clientes
  VIP:        "bg-purple-100 text-purple-800",
  Fidelidade: "bg-blue-100 text-blue-800",
  Nova:       "bg-teal-100 text-teal-800",
  // serviços
  Ativo:      "bg-green-100 text-green-800",
  Pausado:    "bg-yellow-100 text-yellow-800",
  // pagamentos
  Pago:       "bg-green-100 text-green-800",
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
      styles[status] || "bg-gray-100 text-gray-600"
    )}>
      {status}
    </span>
  )
}
