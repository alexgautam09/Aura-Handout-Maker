export type Report = {
  ok: boolean
  summary: string
  log: string
  line: number | null
  warnings: string[]
  elapsed: number
  rev: number
}
export type Entry = { id: string; name: string; rev: number; built: number | null }
export type Doc = Entry & { source: string; engine: string; report: Report | null }
export type Info = {
  tools: Record<string, string | null>
  style: string
  template: string
  database: string
}

export async function api<T>(route: string, method = 'GET', payload?: unknown): Promise<T> {
  const res = await fetch('/api/' + route, {
    method,
    headers: { 'X-Aura-Request': 'editor', 'Content-Type': 'application/json' },
    body: payload === undefined ? undefined : JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok)
    throw new Error(typeof data.detail === 'string' ? data.detail : 'Could not complete this operation.')
  return data
}
export const path = (doc: Entry) => 'documents/' + doc.id
export function download(name: string, value: Blob) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(value)
  a.download = name.replace(/[<>:"/\\|?*]/g, '-')
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}
