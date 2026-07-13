"use client"

import { cn } from "@/lib/utils"
import { api } from "@/lib/api"
import { useRouter } from "next/navigation"
import {
  LayoutDashboard, CalendarHeart, Users, Sparkles,
  PackageOpen, CreditCard, LogOut, X,
} from "lucide-react"

export type Screen = "dashboard" | "agenda" | "clientes" | "servicos" | "produtos" | "pagamentos"

type NavItem = { id: Screen; label: string; icon: typeof LayoutDashboard }

const items: NavItem[] = [
  { id: "dashboard",  label: "Dashboard",    icon: LayoutDashboard },
  { id: "agenda",     label: "Agenda",        icon: CalendarHeart },
  { id: "clientes",   label: "Clientes",      icon: Users },
  { id: "servicos",   label: "Serviços",      icon: Sparkles },
  { id: "produtos",   label: "Estoque",       icon: PackageOpen },
  { id: "pagamentos", label: "Pagamentos",    icon: CreditCard },
]

type Props = {
  active: Screen
  onNavigate: (s: Screen) => void
  open: boolean
  onClose: () => void
}

export function Sidebar({ active, onNavigate, open, onClose }: Props) {
  const router = useRouter()

  async function handleLogout() {
    await api.logout().catch(() => {})
    router.push("/login")
  }

  return (
    <>
      {/* overlay mobile */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/30 md:hidden"
          onClick={onClose}
        />
      )}

      <aside className={cn(
        "fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-border/70 bg-card transition-transform duration-200 md:static md:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* header */}
        <div className="flex items-center justify-between px-6 py-5">
          <span className="font-serif text-xl font-semibold text-foreground">AC Studio Nitopi</span>
          <button className="md:hidden text-muted-foreground" onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* nav */}
        <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
          {items.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { onNavigate(id); onClose() }}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors",
                active === id
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </button>
          ))}
        </nav>

        {/* logout */}
        <div className="border-t border-border/70 px-3 py-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Sair
          </button>
        </div>
      </aside>
    </>
  )
}
