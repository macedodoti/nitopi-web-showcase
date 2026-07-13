/** @type {import('next').NextConfig} */

// Headers de segurança aplicados a todas as rotas (defense-in-depth).
// Mitigam clickjacking, MIME-sniffing, vazamento de referrer e abuso de APIs do browser.
const securityHeaders = [
  // Impede que o site seja embutido em <iframe> de outra origem (clickjacking).
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  // Impede o browser de "adivinhar" o content-type (MIME sniffing).
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Limita o que é enviado no header Referer para outras origens.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Desativa APIs sensíveis do browser que o app não usa.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  // Força HTTPS por 2 anos (o deploy na Vercel já é HTTPS-only).
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
]

const nextConfig = {
  devIndicators: false,
  // Erros de tipo agora quebram o build (fail-fast). Antes estavam silenciados e
  // escondiam um import quebrado em dashboard-screen.tsx. Ver security-audit/.
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
}

export default nextConfig
