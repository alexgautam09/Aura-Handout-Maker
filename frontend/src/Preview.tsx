import { useEffect, useRef, useState } from 'react'
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy, type RenderTask } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  ScanLine,
  FileText,
  FileOutput,
} from 'lucide-react'
GlobalWorkerOptions.workerSrc = workerUrl

type Props = { url: string; stale: boolean; expanded: boolean; expand: () => void }
export function Preview({ url, stale, expanded, expand }: Props) {
  const [pdf, setPdf] = useState<PDFDocumentProxy>()
  const [page, setPage] = useState(1)
  const [zoom, setZoom] = useState(100)
  const [error, setError] = useState('')
  const [width, setWidth] = useState(0)
  const holder = useRef<HTMLDivElement>(null)
  const paper = useRef<HTMLDivElement>(null)
  const targetY = useRef<number | null>(null)
  useEffect(() => {
    const obs = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)))
    obs.observe(holder.current!)
    return () => obs.disconnect()
  }, [])
  useEffect(() => {
    setError('')
    setPdf(undefined)
    if (!url) return
    let active = true
    const controller = new AbortController()
    let loading: ReturnType<typeof getDocument> | undefined
    async function openBuild() {
      // The local endpoint returns one complete, revision-specific PDF.
      const response = await fetch(url, { signal: controller.signal })
      if (!response.ok) throw new Error('This build is unavailable. Reload the handout.')
      const data = await response.arrayBuffer()
      if (!active) return
      loading = getDocument({ data, useWasm: false })
      const doc = await loading.promise
      if (!active) return
      setPage((p) => Math.min(p, doc.numPages))
      setPdf(doc)
    }
    void openBuild().catch((err) => {
      if (active) setError(String(err))
    })
    return () => {
      active = false
      controller.abort()
      void loading?.destroy()
    }
  }, [url])
  useEffect(() => {
    if (!pdf || !width || !paper.current) return
    let active = true,
      task: RenderTask | undefined
    const parent = paper.current
    pdf
      .getPage(page)
      .then(async (p) => {
        if (!active) return
        const target = Math.round((Math.min(width, expanded ? 960 : 1100) * zoom) / 100)
        const base = p.getViewport({ scale: 1 })
        const density = Math.max(2, window.devicePixelRatio)
        const viewport = p.getViewport({ scale: (target * density) / base.width })
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(viewport.width)
        canvas.height = Math.round(viewport.height)
        canvas.style.width = target + 'px'
        canvas.setAttribute('aria-label', 'Compiled PDF page ' + page)
        task = p.render({ canvas, viewport })
        await task.promise
        if (!active) return
        parent.replaceChildren(canvas)
        const layout = p.getViewport({ scale: target / base.width })
        const scrollToRef = (y: number) => {
          holder.current?.scrollTo({ top: Math.max(0, layout.convertToViewportPoint(0, y)[1] - 45) })
        }
        if (targetY.current !== null) {
          scrollToRef(targetY.current)
          targetY.current = null
        }
        // Restrict interactive annotations to destinations inside this PDF.
        const links = await p.getAnnotations({ intent: 'display' })
        if (!active) return
        for (const link of links) {
          if (link.subtype !== 'Link' || !link.dest || !link.rect) continue
          const [x1, y1, x2, y2] = layout.convertToViewportRectangle(link.rect)
          const button = document.createElement('button')
          button.className = 'xref'
          button.setAttribute('aria-label', 'Follow cross-reference')
          Object.assign(button.style, {
            left: Math.min(x1, x2) + 'px',
            top: Math.min(y1, y2) + 'px',
            width: Math.abs(x2 - x1) + 'px',
            height: Math.abs(y2 - y1) + 'px',
          })
          button.onclick = async () => {
            try {
              const dest =
                typeof link.dest === 'string' ? await pdf.getDestination(link.dest) : link.dest
              if (!dest) return
              const index = typeof dest[0] === 'number' ? dest[0] : await pdf.getPageIndex(dest[0])
              if (!active || index < 0 || index >= pdf.numPages) return
              const y = dest[1]?.name === 'XYZ' ? dest[3] : null
              if (index + 1 === page) {
                if (typeof y === 'number') scrollToRef(y)
              } else {
                targetY.current = typeof y === 'number' ? y : null
                setPage(index + 1)
              }
            } catch {
              if (active) button.disabled = true
            }
          }
          parent.appendChild(button)
        }
      })
      .catch((e) => {
        if (active) setError(String(e))
      })
    return () => {
      active = false
      task?.cancel()
    }
  }, [pdf, page, width, zoom, expanded])
  useEffect(() => {
    holder.current?.scrollTo(0, 0)
  }, [page])
  return (
    <section className="preview">
      <div className="bar previewbar">
        <div className="caption">
          <FileText size={16} />
          <span>PDF Preview</span>
        </div>
        <div className="buttons pages">
          <button
            aria-label="Previous page"
            disabled={!pdf || page === 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft />
          </button>
          <span className="pageNum">{page}</span>
          <span className="muted">/</span>
          <span>{pdf?.numPages ?? '–'}</span>
          <button
            aria-label="Next page"
            disabled={!pdf || page >= pdf.numPages}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight />
          </button>
        </div>
        <div className="buttons zoom">
          <button aria-label="Zoom out" disabled={zoom <= 50} onClick={() => setZoom(zoom - 10)}>
            <Minus />
          </button>
          <button title="Reset zoom" onClick={() => setZoom(100)}>
            {zoom}%
          </button>
          <button aria-label="Zoom in" disabled={zoom >= 250} onClick={() => setZoom(zoom + 10)}>
            <Plus />
          </button>
          <button className="fit" aria-label="Fit width" onClick={() => setZoom(100)}>
            <ScanLine />
          </button>
          <span className="divider" />
          <button aria-label={expanded ? 'Restore split view' : 'Expand preview'} onClick={expand}>
            {expanded ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
      </div>
      {stale && url && <div className="outdated">Showing the previous build. Compile to update.</div>}
      <div className="viewer" ref={holder}>
        {error ? (
          <div className="empty">{error}</div>
        ) : !url ? (
          <div className="empty">
            <FileOutput size={32} />
            <b>No PDF yet</b>Compile this document to preview it.
          </div>
        ) : (
          <div className="paper" ref={paper} key={url} />
        )}
      </div>
    </section>
  )
}
