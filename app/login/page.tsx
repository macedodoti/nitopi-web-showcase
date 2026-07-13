"use client"

import { useState, FormEvent } from "react"
import { useRouter } from "next/navigation"
import { api } from "@/lib/api"

export default function LoginPage() {
  const router = useRouter()
  const [usuario, setUsuario] = useState("")
  const [senha, setSenha] = useState("")
  const [erro, setErro] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErro("")
    setLoading(true)
    try {
      await api.login(usuario, senha)
      router.push("/")
    } catch (err: any) {
      setErro(err.message || "Erro ao fazer login.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="font-serif text-3xl font-semibold text-foreground">AC Studio Nitopi</h1>
          <p className="mt-1 text-sm text-muted-foreground">Sistema de Gestão</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-3xl border border-border/70 bg-card p-8 shadow-sm">
          {erro && (
            <p className="rounded-2xl bg-destructive/10 px-4 py-2 text-sm text-destructive">
              {erro}
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">Usuário</label>
            <input
              type="text"
              value={usuario}
              onChange={e => setUsuario(e.target.value)}
              required
              autoComplete="username"
              className="rounded-2xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">Senha</label>
            <input
              type="password"
              value={senha}
              onChange={e => setSenha(e.target.value)}
              required
              autoComplete="current-password"
              className="rounded-2xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-2xl bg-primary py-2.5 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-60"
          >
            {loading ? "Entrando…" : "Entrar"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Leandro Godoy Macedo ·{" "}
          <a
            href="https://linkedin.com/in/leandro-macedo-dba"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground"
          >
            LinkedIn
          </a>
        </p>
      </div>
    </div>
  )
}
