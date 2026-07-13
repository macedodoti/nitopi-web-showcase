"use client"

import { Menu } from "lucide-react"

type Props = {
  title: string
  subtitle: string
  onMenuClick: () => void
}

export function Topbar({ title, subtitle, onMenuClick }: Props) {
  return (
    <header className="flex items-center justify-between border-b border-border/70 bg-card px-5 py-4 md:px-8">
      <div className="flex items-center gap-4">
        <button
          className="text-muted-foreground md:hidden"
          onClick={onMenuClick}
          aria-label="Abrir menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="font-serif text-lg font-semibold text-foreground">{title}</h1>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
    </header>
  )
}
