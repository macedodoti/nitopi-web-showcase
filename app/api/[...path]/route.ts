import { NextRequest, NextResponse } from 'next/server'
import * as https from 'node:https'
import * as http from 'node:http'
import { URL } from 'node:url'
import * as zlib from 'node:zlib'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const API_URL = process.env.API_URL || 'http://localhost:3002'

interface UpstreamResponse {
  status: number
  headers: http.IncomingHttpHeaders
  body: Buffer
}

function proxyRequest(
  target: string,
  method: string,
  headers: Record<string, string>,
  body?: Buffer,
): Promise<UpstreamResponse> {
  return new Promise((resolve, reject) => {
    const url = new URL(target)
    const lib = url.protocol === 'https:' ? https : http

    const reqOptions: http.RequestOptions = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + url.search,
      method,
      headers,
    }

    const req = lib.request(reqOptions, (res) => {
      const chunks: Buffer[] = []
      res.on('data', (chunk: Buffer) => chunks.push(chunk))
      res.on('end', () => {
        let raw = Buffer.concat(chunks)
        const encoding = res.headers['content-encoding']

        // Descomprime se necessário (Render pode gzipar mesmo com accept-encoding: identity)
        if (encoding === 'gzip' || encoding === 'x-gzip') {
          try { raw = zlib.gunzipSync(raw) } catch { /* deixa como está */ }
        } else if (encoding === 'deflate') {
          try { raw = zlib.inflateSync(raw) } catch { /* deixa como está */ }
        } else if (encoding === 'br') {
          try { raw = zlib.brotliDecompressSync(raw) } catch { /* deixa como está */ }
        }

        resolve({ status: res.statusCode ?? 200, headers: res.headers, body: raw })
      })
      res.on('error', reject)
    })

    req.on('error', reject)
    if (body && body.length > 0) req.write(body)
    req.end()
  })
}

async function handler(req: NextRequest): Promise<NextResponse> {
  const path = req.nextUrl.pathname
  const search = req.nextUrl.search
  const target = `${API_URL}${path}${search}`

  const reqHeaders: Record<string, string> = {
    'accept-encoding': 'identity', // preferência: sem compressão
  }
  const contentType = req.headers.get('content-type')
  if (contentType) reqHeaders['content-type'] = contentType
  const cookie = req.headers.get('cookie')
  if (cookie) reqHeaders['cookie'] = cookie

  let body: Buffer | undefined
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    body = Buffer.from(await req.arrayBuffer())
    if (body.length > 0) reqHeaders['content-length'] = String(body.length)
  }

  let upstream: UpstreamResponse
  try {
    upstream = await proxyRequest(target, req.method, reqHeaders, body)
  } catch {
    return NextResponse.json({ error: 'API indisponível' }, { status: 503 })
  }

  const resHeaders = new Headers()
  for (const [key, value] of Object.entries(upstream.headers)) {
    if (!value) continue
    const k = key.toLowerCase()
    // Removemos headers relacionados a compressão/tamanho (body já foi descomprimido)
    if (k === 'content-encoding') continue
    if (k === 'transfer-encoding') continue
    if (k === 'content-length') continue
    if (k === 'set-cookie') {
      const cookies = Array.isArray(value) ? value : [value as string]
      cookies.forEach(c => resHeaders.append('set-cookie', c))
    } else {
      resHeaders.set(key, Array.isArray(value) ? value.join(', ') : (value as string))
    }
  }

  // Content-Length correto após eventual descompressão
  resHeaders.set('content-length', String(upstream.body.length))

  return new NextResponse(upstream.body, { status: upstream.status, headers: resHeaders })
}

export const GET = handler
export const POST = handler
export const PUT = handler
export const DELETE = handler
export const PATCH = handler
