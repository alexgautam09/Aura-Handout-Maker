import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Check,
  ChevronDown,
  ChevronRight,
  CloudCheck,
  CodeXml,
  Download,
  FilePlus2,
  FileText,
  FileUp,
  FolderOpen,
  History,
  LockKeyhole,
  PanelLeft,
  Play,
  Plus,
  Redo2,
  Search,
  Settings2,
  Square,
  Terminal,
  Undo2,
  X,
  CircleAlert,
  CheckCircle2,
  LoaderCircle,
  PencilLine,
  FileCode2,
  ListTree,
  HardDrive,
  BookOpen,
  FileDown,
} from 'lucide-react'
import { createEditor, keys, outline, insert, snippets, type Editor } from './editor'
import { api, path, download, type Entry, type Doc, type Report, type Info } from './api'
import { Preview } from './Preview'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './style.css'

const engineName = (engine: string) => (engine === 'lualatex' ? 'LuaLaTeX' : 'pdfLaTeX')
const labelOf = (e: unknown) => (e instanceof Error ? e.message : String(e))
type Panel = 'new' | 'rename' | 'settings' | 'log' | 'open' | 'import' | 'snippets' | 'project' | ''
type Input = { source: string; engine: string; name: string }
const readInput = ({ source, engine, name }: Doc): Input => ({ source, name, engine })
const changed = (a: Input, b: Input) =>
  a.source !== b.source || a.engine !== b.engine || a.name !== b.name

function App({ initial, info, entries }: { initial: Doc; info: Info; entries: Entry[] }) {
  const [doc, setDoc] = useState(initial),
    [list, setList] = useState(entries)
  const [draft, setDraft] = useState<Input>(readInput(initial))
  const [saving, setSaving] = useState(false),
    [busy, setBusy] = useState(false)
  const [panel, setPanel] = useState<Panel>(''),
    [msg, setMsg] = useState('')
  const [style, setStyle] = useState(false),
    [sidebar, setSidebar] = useState(innerWidth > 970)
  const [expanded, setExpanded] = useState(false),
    [mobilePdf, setMobilePdf] = useState(false)
  const [size, setSize] = useState(Number(localStorage.getItem('size')) || 14)
  const [cursor, setCursor] = useState({ lineNumber: 1, column: 1 })
  const [name, setName] = useState(''),
    [template, setTemplate] = useState('Blank handout')
  const [imported, setImported] = useState('')
  const [showFiles, setShowFiles] = useState(true),
    [showOutline, setShowOutline] = useState(true)
  const [version, setVersion] = useState(0)
  const [split, setSplit] = useState(49)
  const [seconds, setSeconds] = useState(0)
  const host = useRef<HTMLDivElement>(null),
    ed = useRef<Editor | null>(null),
    upload = useRef<HTMLInputElement>(null)
  const saved = useRef(initial),
    input = useRef(draft),
    queue = useRef(Promise.resolve())
  const activeBuild = useRef(false),
    view = useRef<ReturnType<Editor['saveViewState']>>(null)
  const goTo = useRef(0)
  const dirty = changed(draft, doc),
    stale = dirty || doc.built !== doc.rev
  const bad = doc.report && !doc.report.ok && doc.report.rev === doc.rev
  const pdfUrl = doc.built ? '/api/' + path(doc) + '/pdf/' + doc.built + '?v=' + version : ''
  const sections = outline(draft.source)
  const current = sections.filter((s) => s.line <= cursor.lineNumber).at(-1)
  const save = useCallback(() => {
    const next = queue.current.then(async () => {
      const before = saved.current,
        value = input.current
      if (!changed(value, before)) return
      setSaving(true)
      try {
        const updated = await api<Doc>(path(before), 'PUT', { ...value, rev: before.rev })
        saved.current = updated
        setDoc(updated)
        setList((l) => [updated, ...l.filter((e) => e.id !== updated.id)])
      } finally {
        setSaving(false)
      }
    })
    queue.current = next.catch((e) => setMsg(labelOf(e)))
    return next
  }, [])
  useEffect(() => {
    const compact = window.matchMedia('(max-width: 970px)')
    const adjust = () => {
      setSidebar(!compact.matches)
      if (compact.matches) setExpanded(false)
    }
    compact.addEventListener('change', adjust)
    return () => compact.removeEventListener('change', adjust)
  }, [])
  useEffect(() => {
    if (panel && innerWidth <= 970) setSidebar(false)
  }, [panel])
  function update(change: Partial<Input>) {
    input.current = { ...input.current, ...change }
    setDraft(input.current)
  }
  useEffect(() => {
    if (!dirty) return
    const timer = setTimeout(() => {
      void save().catch(() => {})
    }, 500)
    const prevent = (e: BeforeUnloadEvent) => {
      if (changed(input.current, saved.current)) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    window.addEventListener('beforeunload', prevent)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('beforeunload', prevent)
    }
  }, [draft, dirty, save])
  useEffect(() => {
    if (!busy) return
    const start = Date.now()
    setSeconds(0)
    const t = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(t)
  }, [busy])
  const compile = useCallback(async () => {
    if (activeBuild.current) return
    activeBuild.current = true
    setPanel('')
    setMsg('')
    try {
      await save()
      setBusy(true)
      const prior = saved.current
      const report = await api<Report>(path(prior) + '/compile', 'POST', { rev: prior.rev })
      await queue.current
      const result = { ...saved.current, report, built: report.ok ? prior.rev : saved.current.built }
      saved.current = result
      setDoc(result)
      if (report.ok) setVersion((v) => v + 1)
      else setPanel('log')
    } catch (e) {
      setMsg(labelOf(e))
    } finally {
      setBusy(false)
      activeBuild.current = false
    }
  }, [save])

  useEffect(() => {
    const editor = createEditor(host.current!, style ? info.style : input.current.source, style, size)
    ed.current = editor
    const listen = editor.onDidChangeModelContent(() => {
      if (!style) {
        const model = editor.getModel()!
        update({ source: model.getValue(0, true) })
      }
    })
    const position = editor.onDidChangeCursorPosition((e) => setCursor(e.position))
    keys(editor, compile, () => {
      void save().catch(() => {})
    })
    if (!style && view.current) editor.restoreViewState(view.current)
    if (!style && goTo.current) {
      jump(goTo.current)
      goTo.current = 0
    }
    setCursor(editor.getPosition()!)
    return () => {
      if (!style) view.current = editor.saveViewState()
      listen.dispose()
      position.dispose()
      const model = editor.getModel()
      editor.dispose()
      model?.dispose()
    }
  }, [style, doc.id])
  useEffect(() => {
    ed.current?.updateOptions({ fontSize: size, lineHeight: Math.round(size * 1.72) })
    localStorage.setItem('size', String(size))
  }, [size])
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPanel('')
        setMsg('')
        setExpanded(false)
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.defaultPrevented) {
        e.preventDefault()
        void compile()
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        void save().catch(() => {})
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [compile, save])
  useEffect(() => {
    document.title = draft.name + ' · Aura Handout Maker'
    localStorage.setItem('current', doc.id)
  }, [draft.name, doc.id])
  function jump(line: number) {
    setPanel('')
    setExpanded(false)
    setMobilePdf(false)
    if (style) {
      goTo.current = line
      setStyle(false)
      return
    }
    ed.current?.setPosition({ lineNumber: line, column: 1 })
    ed.current?.revealLineInCenter(line)
    ed.current?.focus()
  }
  async function switchDocument(factory: () => Promise<Doc>) {
    if (activeBuild.current) return
    try {
      await save()
      const d = await factory()
      if (changed(saved.current, input.current)) await save()
      setList((l) => [d, ...l.filter((e) => e.id !== d.id)])
      setDoc(d)
      saved.current = d
      update(readInput(d))
      view.current = null
      setPanel('')
      setStyle(false)
      setExpanded(false)
      setMobilePdf(false)
      setMsg('')
      if (innerWidth < 970) setSidebar(false)
    } catch (e) {
      setMsg(labelOf(e))
    }
  }
  function create() {
    const title = name.trim()
    if (!title) return
    if (panel === 'rename') {
      update({ name: title })
      setPanel('')
      return
    }
    const escape: Record<string, string> = {
      '\\': '\\textbackslash{}',
      '~': '\\textasciitilde{}',
      '^': '\\textasciicircum{}',
    }
    const clean = title.replace(/[\\#$%&_{}~^]/g, (c) => escape[c] ?? '\\' + c)
    const blank = info.template
      .replace('\\title{Number Theory}', () => '\\title{' + clean + '}')
      .replace(/\\section\{Divisibility\}[\s\S]*?\\end\{theorem\}/, '\\section{Introduction}\n\n')
    const source = panel === 'import' ? imported : template === 'Minimal example' ? info.template : blank
    void switchDocument(() =>
      api<Doc>('documents', 'POST', { name: title, source, engine: draft.engine }),
    )
  }
  async function readFile(file: File) {
    try {
      const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(
        await file.arrayBuffer(),
      )
      if (text.includes('\0')) throw new Error()
      setImported(text)
      setName(file.name.replace(/\.tex$/i, ''))
      setPanel('import')
    } catch {
      setMsg('Choose a UTF-8 LaTeX source file.')
    }
  }
  async function exportPdf() {
    try {
      if (stale || !pdfUrl || bad || busy) return
      const r = await fetch(pdfUrl)
      if (!r.ok) throw new Error('The stored PDF changed. Reload and try again.')
      const data = await r.blob()
      if (changed(input.current, doc)) throw new Error('Compile your changes before exporting.')
      download(draft.name + '.pdf', data)
    } catch (e) {
      setMsg(labelOf(e))
    }
  }
  function sourceDownload() {
    download(
      style ? 'evan.sty' : draft.name + '.tex',
      new Blob([style ? info.style : draft.source], { type: 'text/plain;charset=utf-8' }),
    )
    setPanel('')
  }
  const popup = panel === 'project' || panel === 'snippets'
  function toggle(p: Panel) {
    setPanel(panel === p ? '' : p)
  }
  const buildText = busy
    ? 'Compiling… ' + seconds + 's'
    : bad
      ? 'Build failed'
      : stale
        ? 'Compile needed'
        : doc.report
          ? doc.report.warnings.length
            ? 'Build with warnings'
            : 'Compiled in ' + doc.report.elapsed + 's'
          : 'PDF up to date'
  return (
    <div className={'app' + (mobilePdf ? ' mobilePdf' : '') + (expanded ? ' expanded' : '')}>
      <input
        hidden
        type="file"
        ref={upload}
        accept=".tex"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void readFile(file)
          e.target.value = ''
        }}
      />
      {popup && <div className="dismiss" onMouseDown={() => setPanel('')} />}
      <header>
        <div className="brand">
          <img alt="" src="/mark.svg" />
          <span>Aura Handout Maker</span>
        </div>
        <span className="divider" />
        <div className="relative">
          <button className="docname" onClick={() => toggle('project')}>
            <FolderOpen />
            <b>{draft.name}</b>
            <ChevronDown />
          </button>
          {panel === 'project' && (
            <div className="menu projectMenu">
              <button
                disabled={busy}
                onClick={() => {
                  setName('')
                  setTemplate('Blank handout')
                  setPanel('new')
                }}
              >
                <FilePlus2 />
                New handout
              </button>
              <button disabled={busy} onClick={() => setPanel('open')}>
                <FolderOpen />
                Open handout
              </button>
              <button
                disabled={busy}
                onClick={() => {
                  setPanel('')
                  upload.current?.click()
                }}
              >
                <FileUp />
                Import .tex file
              </button>
              <hr />
              <button
                onClick={() => {
                  setName(draft.name)
                  setPanel('rename')
                }}
              >
                <PencilLine />
                Rename handout
              </button>
              <button onClick={sourceDownload}>
                <FileDown />
                Download {style ? 'evan.sty' : 'source'}
              </button>
              <hr />
              <button onClick={() => setPanel('settings')}>
                <Settings2 />
                Settings
              </button>
            </div>
          )}
        </div>
        <div className="grow" />
        <span className="save">
          <CloudCheck />
          {saving ? 'Saving…' : dirty ? 'Unsaved edits' : 'Saved locally'}
        </span>
        <button
          className="primary compile"
          onClick={() =>
            busy
              ? void api(path(doc) + '/cancel', 'POST').catch((e) => setMsg(labelOf(e)))
              : void compile()
          }
          title={busy ? 'Cancel build' : 'Compile  Ctrl + Enter'}
        >
          {busy ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
          {busy ? 'Cancel' : 'Compile'}
        </button>
        <button
          className="secondary export"
          aria-label="Export PDF"
          title={stale ? 'Compile to export the current revision' : 'Export PDF'}
          onClick={exportPdf}
          disabled={stale || !!bad || busy}
        >
          <Download />
          <span>Export PDF</span>
        </button>
      </header>
      <div className="mobileSwitch">
        <button onClick={() => setSidebar(!sidebar)}>
          <PanelLeft />
          Files
        </button>
        <button className={!mobilePdf ? 'selected' : ''} onClick={() => setMobilePdf(false)}>
          Source
        </button>
        <button className={mobilePdf ? 'selected' : ''} onClick={() => setMobilePdf(true)}>
          PDF Preview
        </button>
        <button onClick={() => setPanel('log')}>
          <Terminal />
        </button>
      </div>
      <main>
        {sidebar && (
          <>
            <div className="shade" onClick={() => setSidebar(false)} />
            <aside>
              <div className="sideTitle">
                <button onClick={() => setShowFiles(!showFiles)}>
                  {showFiles ? <ChevronDown /> : <ChevronRight />}Project files
                </button>
                <button
                  aria-label="Import LaTeX file"
                  disabled={busy}
                  title="Import .tex as a new handout"
                  onClick={() => upload.current?.click()}
                >
                  <FileUp />
                </button>
              </div>
              {showFiles && (
                <div className="sideList">
                  <button
                    className={!style ? 'selected' : ''}
                    onClick={() => {
                      setStyle(false)
                      setMobilePdf(false)
                      if (innerWidth < 970) setSidebar(false)
                    }}
                  >
                    <FileCode2 />
                    main.tex
                  </button>
                  <button
                    className={style ? 'selected' : ''}
                    onClick={() => {
                      setStyle(true)
                      setMobilePdf(false)
                      if (innerWidth < 970) setSidebar(false)
                    }}
                  >
                    <FileText />
                    evan.sty
                    <div className="grow" />
                    <LockKeyhole size={13} />
                  </button>
                </div>
              )}
              <div className="sideTitle outlineTitle">
                <button onClick={() => setShowOutline(!showOutline)}>
                  {showOutline ? <ChevronDown /> : <ChevronRight />}Outline
                </button>
                <ListTree size={16} />
              </div>
              {showOutline && (
                <div className="outline">
                  {sections.length === 0 && <p>Sections appear here as you write.</p>}
                  {sections.map((s) => (
                    <button
                      key={s.line}
                      title={s.name}
                      className={(s.level ? 'sub ' : '') + (s === current && !style ? 'current' : '')}
                      onClick={() => {
                        jump(s.line)
                        if (innerWidth < 970) setSidebar(false)
                      }}
                    >
                      <i>{s.num}</i>
                      <span>{s.name}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="grow" />
              <div className="sideFoot">
                <button onClick={() => setPanel('open')} disabled={busy}>
                  <BookOpen />
                  Handout library
                </button>
                <button onClick={() => setPanel('settings')}>
                  <Settings2 />
                  Settings
                </button>
              </div>
            </aside>
          </>
        )}
        <div className="workspace">
          <section className="source" style={{ width: split + '%' }}>
            <div className="bar sourceBar">
              <button className="fold" aria-label="Toggle sidebar" onClick={() => setSidebar(!sidebar)}>
                <PanelLeft />
              </button>
              <div className="tab">
                <CodeXml />
                {style ? 'evan.sty' : 'main.tex'}
              </div>
              <div className="grow" />
              <div className="buttons">
                {style ? (
                  <button title="Download style" onClick={sourceDownload}>
                    <LockKeyhole />
                    Read only
                  </button>
                ) : (
                  <div className="relative">
                    <button className="insert" onClick={() => toggle('snippets')}>
                      <Plus />
                      Insert
                      <ChevronDown />
                    </button>
                    {panel === 'snippets' && (
                      <div className="menu snippetMenu">
                        {Object.keys(snippets).map((n) => (
                          <button
                            key={n}
                            onClick={() => {
                              if (ed.current) insert(ed.current, n)
                              setPanel('')
                            }}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <span className="divider" />
                <button
                  aria-label="Undo"
                  disabled={style}
                  onClick={() => {
                    ed.current?.focus()
                    ed.current?.trigger('ui', 'undo', null)
                  }}
                >
                  <Undo2 />
                </button>
                <button
                  aria-label="Redo"
                  disabled={style}
                  onClick={() => {
                    ed.current?.focus()
                    ed.current?.trigger('ui', 'redo', null)
                  }}
                >
                  <Redo2 />
                </button>
                <button
                  aria-label="Find in source"
                  onClick={() => ed.current?.trigger('ui', 'actions.find', null)}
                >
                  <Search />
                </button>
              </div>
            </div>
            <div
              className="editor"
              ref={host}
              onMouseDown={() => {
                if (popup) setPanel('')
              }}
            />
          </section>
          <div
            className="split"
            role="separator"
            aria-label="Resize panels"
            aria-orientation="vertical"
            tabIndex={0}
            onKeyDown={(e) => {
              if (['ArrowRight', 'ArrowLeft'].includes(e.key))
                setSplit(Math.max(32, Math.min(67, split + (e.key === 'ArrowLeft' ? -2 : 2))))
            }}
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
              const r = e.currentTarget.parentElement!.getBoundingClientRect()
              setSplit(Math.max(32, Math.min(67, ((e.clientX - r.left) * 100) / r.width)))
            }}
            onDoubleClick={() => setSplit(49)}
          />
          <Preview
            key={doc.id}
            url={pdfUrl}
            stale={stale || !!bad}
            expanded={expanded}
            expand={() => setExpanded(!expanded)}
          />
        </div>
      </main>
      <footer>
        <button
          className={'status ' + (bad ? 'failed' : stale ? 'muted' : '')}
          onClick={() => setPanel('log')}
        >
          {busy ? (
            <LoaderCircle className="spin" />
          ) : bad ? (
            <CircleAlert />
          ) : stale ? (
            <History />
          ) : (
            <CheckCircle2 />
          )}
          {buildText}
        </button>
        <span className="divider" />
        <button onClick={() => setPanel('log')}>
          <Terminal />
          Build log
        </button>
        <div className="grow" />
        <span>
          Ln {cursor.lineNumber}, Col {cursor.column}
        </span>
        <span className="encoding">UTF-8</span>
        <button onClick={() => setPanel('settings')}>
          {engineName(draft.engine)}
          <ChevronDown />
        </button>
      </footer>
      {panel && !popup && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setPanel('')
          }}
        >
          <div role="dialog" aria-modal="true" className={'modal ' + panel}>
            <div className="modalTitle">
              <h2>
                {
                  {
                    new: 'New handout',
                    rename: 'Rename handout',
                    settings: 'Settings',
                    log: 'Build log',
                    open: 'Handout library',
                    import: 'Import LaTeX source',
                  }[panel]
                }
              </h2>
              <button aria-label="Close" onClick={() => setPanel('')}>
                <X />
              </button>
            </div>
            {['import', 'new', 'rename'].includes(panel) && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  create()
                }}
              >
                <label>
                  Handout name
                  <input
                    autoFocus
                    required
                    value={name}
                    maxLength={160}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                {panel === 'new' && (
                  <label>
                    Starting point
                    <select value={template} onChange={(e) => setTemplate(e.target.value)}>
                      <option>Blank handout</option>
                      <option>Minimal example</option>
                    </select>
                  </label>
                )}
                {panel === 'import' && (
                  <p>
                    Import as a separate handout. Only compile trusted sources. TeX and Asymptote run
                    locally and can access your computer.
                  </p>
                )}
                {panel === 'rename' && (
                  <p>
                    This changes the library name. The title inside your LaTeX source stays as written.
                  </p>
                )}
                <div className="actions">
                  <button type="button" onClick={() => setPanel('')}>
                    Cancel
                  </button>
                  <button className="primary" disabled={!name.trim()}>
                    {panel === 'rename'
                      ? 'Rename'
                      : panel === 'new'
                        ? 'Create handout'
                        : 'Import source'}
                  </button>
                </div>
              </form>
            )}
            {panel === 'open' && (
              <>
                <div className="library">
                  {list.map((item) => (
                    <button
                      key={item.id}
                      onClick={() =>
                        item.id === doc.id
                          ? setPanel('')
                          : void switchDocument(() => api<Doc>(path(item)))
                      }
                    >
                      <FileText />
                      {item.id === doc.id ? draft.name : item.name}
                      <div className="grow" />
                      {item.id === doc.id ? <Check /> : <ChevronRight />}
                    </button>
                  ))}
                </div>
                <div className="actions">
                  <button
                    onClick={() => {
                      setPanel('')
                      upload.current?.click()
                    }}
                  >
                    <FileUp />
                    Import .tex
                  </button>
                  <button
                    className="primary"
                    onClick={() => {
                      setName('')
                      setTemplate('Blank handout')
                      setPanel('new')
                    }}
                  >
                    <Plus />
                    New handout
                  </button>
                </div>
              </>
            )}
            {panel === 'settings' && (
              <>
                <label>
                  Compiler for this handout
                  <select
                    disabled={busy}
                    value={draft.engine}
                    onChange={(e) => update({ engine: e.target.value })}
                  >
                    <option value="lualatex">LuaLaTeX</option>
                    <option value="pdflatex">pdfLaTeX</option>
                  </select>
                </label>
                <label>
                  Editor font size
                  <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
                    {[12, 13, 14, 15, 16, 18, 20].map((n) => (
                      <option key={n} value={n}>
                        {n} px
                      </option>
                    ))}
                  </select>
                </label>
                <h3>Local tools</h3>
                {Object.entries(info.tools).map(([name, location]) => (
                  <div key={name} className="tool">
                    <strong>{name}</strong>
                    <code>{location || 'Not found on PATH'}</code>
                  </div>
                ))}
                <h3>
                  <HardDrive size={16} /> Library
                </h3>
                <code>{info.database}</code>
                <p>
                  Compile with Ctrl + Enter. Only compile trusted LaTeX and Asymptote files. Use the
                  setup guide for package and font requirements.
                </p>
                <div className="actions">
                  <button className="primary" onClick={() => setPanel('')}>
                    Done
                  </button>
                </div>
              </>
            )}
            {panel === 'log' && (
              <>
                {doc.report ? (
                  <>
                    <h3 className={doc.report.ok ? 'ok' : 'failed'}>{doc.report.summary}</h3>
                    <p>
                      Revision {doc.report.rev} · {doc.report.elapsed} seconds
                    </p>
                    {doc.report.line && (
                      <button className="secondary" onClick={() => jump(doc.report!.line!)}>
                        Go to line {doc.report.line}
                      </button>
                    )}
                    <pre>{doc.report.log}</pre>
                  </>
                ) : (
                  <p>
                    {doc.built
                      ? 'This handout includes a locally compiled example PDF. Compile to generate a new log.'
                      : 'Compile this handout to see the output here.'}
                  </p>
                )}
                <div className="actions">
                  <button disabled={busy} className="primary" onClick={() => void compile()}>
                    <Play />
                    Compile
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {msg && (
        <div role="alert" className="toast">
          {msg}
          <button aria-label="Dismiss" onClick={() => setMsg('')}>
            <X />
          </button>
        </div>
      )}
    </div>
  )
}
const root = createRoot(document.getElementById('root')!)
async function start() {
  const [entries, info] = await Promise.all([api<Entry[]>('documents'), api<Info>('info')])
  const chosen = entries.find((e) => e.id === localStorage.getItem('current')) ?? entries[0]
  const initial = await api<Doc>(path(chosen))
  root.render(<App initial={initial} entries={entries} info={info} />)
}
start().catch((e) => root.render(<p>Could not open the local library. {labelOf(e)}</p>))
