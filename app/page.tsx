"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { api } from "@/lib/api"
import { Sidebar, type Screen } from "@/components/sidebar"
import { Topbar } from "@/components/topbar"
import { DashboardScreen } from "@/components/screens/dashboard-screen"
import { AgendaScreen } from "@/components/screens/agenda-screen"
import { ClientesScreen } from "@/components/screens/clientes-screen"
import { ServicosScreen } from "@/components/screens/servicos-screen"
import { EstoqueScreen } from "@/components/screens/estoque-screen"
import { PagamentosScreen } from "@/components/screens/pagamentos-screen"

const meta: Record<Screen, { title: string; subtitle: string }> = {
  dashboard: { title: "Bom dia", subtitle: "Aqui está o resumo do seu estúdio hoje" },
  agenda: { title: "Agendamentos", subtitle: "Organize a agenda das suas profissionais" },
  clientes: { title: "Clientes", subtitle: "Acompanhe e fidelize suas clientes" },
  servicos: { title: "Serviços", subtitle: "Catálogo de tratamentos e procedimentos" },
  produtos: { title: "Estoque", subtitle: "Controle de produtos e insumos" },
  pagamentos: { title: "Pagamentos", subtitle: "Faturamento, transações e pacotes" },
}

export default function Page() {
  const router = useRouter()
  const [screen, setScreen] = useState<Screen>("dashboard")
  const [menuOpen, setMenuOpen] = useState(false)
  const [userName, setUserName] = useState("")

  useEffect(() => {
    api.me()
      .then(({ user }) => {
        const hora = new Date().getHours()
        const saudacao = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite"
        setUserName(saudacao + ", " + user.nome.split(" ")[0])
      })
      .catch(() => router.push("/login"))
  }, [router])

  const title = screen === "dashboard" && userName ? userName : meta[screen].title

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        active={screen}
        onNavigate={setScreen}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={title}
          subtitle={meta[screen].subtitle}
          onMenuClick={() => setMenuOpen(true)}
        />
        <main className="flex-1 px-5 py-6 md:px-8 md:py-8">
          {screen === "dashboard" && <DashboardScreen />}
          {screen === "agenda" && <AgendaScreen />}
          {screen === "clientes" && <ClientesScreen />}
          {screen === "servicos" && <ServicosScreen />}
          {screen === "produtos" && <EstoqueScreen />}
          {screen === "pagamentos" && <PagamentosScreen />}
        </main>
      </div>
    </div>
  )
}
