import * as monaco from 'monaco-editor/esm/vs/editor/editor.api.js'
import 'monaco-editor/esm/vs/editor/contrib/find/browser/findController.js'
import 'monaco-editor/esm/vs/editor/contrib/bracketMatching/browser/bracketMatching.js'
import 'monaco-editor/esm/vs/editor/contrib/snippet/browser/snippetController2.js'
import 'monaco-editor/esm/vs/editor/contrib/suggest/browser/suggestController.js'
import 'monaco-editor/esm/vs/editor/contrib/hover/browser/hoverContribution.js'
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker.js?worker'

Object.assign(self, { MonacoEnvironment: { getWorker: () => new EditorWorker() } })
export type Editor = monaco.editor.IStandaloneCodeEditor
export const snippets: Record<string, string> = {
  Section: '\\section{¦}',
  Subsection: '\\subsection{¦}',
  'Display math': '\\[\n  ¦\n\\]',
  'Inline math': '$¦$',
  Reference: '\\Cref{¦}',
  Label: '\\label{¦}',
  Walkthrough:
    '\\noindent\\textbf{\\color{green!40!black}Walkthrough.}\n\\begin{walk}\n  \\item ¦\n\\end{walk}',
  'TikZ diagram': '\\begin{center}\n\\begin{tikzpicture}\n  ¦\n\\end{tikzpicture}\n\\end{center}',
  'Asymptote diagram': '\\begin{center}\n\\begin{asy}\n¦\n\\end{asy}\n\\end{center}',
}
for (const name of [
  'Theorem',
  'Proof',
  'Definition',
  'Lemma',
  'Proposition',
  'Corollary',
  'Claim',
  'Remark',
  'Example',
  'Problem',
  'Exercise',
  'Solution',
  'Equation',
  'Align',
]) {
  const env = name === 'Solution' ? 'soln' : name.toLowerCase()
  snippets[name] = '\\begin{' + env + '}\n  ¦\n\\end{' + env + '}'
}
monaco.languages.register({ id: 'latex' })
monaco.languages.setMonarchTokensProvider('latex', {
  tokenizer: {
    root: [
      [/%.*$/, 'comment'],
      [/(\\(?:begin|end))(\{)([a-zA-Z*]+)(\})/, ['keyword', 'brace', 'environment', 'brace']],
      [
        /(\\(?:section|subsection|title|author|label|Cref|ref|eqref)\*?)(\{)([^{}]*)(\})/,
        ['keyword', 'brace', 'argument', 'brace'],
      ],
      [/\\(?:\[|\])|\$\$?/, 'delimiter.math'],
      [/\\(?:[a-zA-Z@]+|.)/, 'keyword'],
      [/[{}]/, 'brace'],
      [/\[[^\]]*\]/, 'parameter'],
      [/[0-9]+/, 'number'],
    ],
  },
})
monaco.languages.setLanguageConfiguration('latex', {
  comments: { lineComment: '%' },
  brackets: [
    ['{', '}'],
    ['[', ']'],
    ['(', ')'],
  ],
  autoClosingPairs: [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
  ],
})
monaco.languages.registerCompletionItemProvider('latex', {
  triggerCharacters: ['\\'],
  provideCompletionItems(model, pos) {
    const word = model.getWordUntilPosition(pos)
    const prefix = model.getLineContent(pos.lineNumber).slice(0, word.startColumn - 1)
    if (!prefix.endsWith('\\')) return { suggestions: [] }
    const range = new monaco.Range(pos.lineNumber, word.startColumn - 1, pos.lineNumber, pos.column)
    return {
      suggestions: Object.entries(snippets).map(([name, s]) => ({
        label: '\\' + name.toLowerCase(),
        kind: monaco.languages.CompletionItemKind.Snippet,
        insertText: s.replaceAll('\\', '\\\\').replaceAll('$', '\\$').replace('¦', '$0'),
        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        range,
      })),
    }
  },
})
monaco.editor.defineTheme('paper', {
  base: 'vs',
  inherit: true,
  rules: [
    { token: 'keyword', foreground: '3456AF' },
    { token: 'environment', foreground: '7C43A0' },
    { token: 'argument', foreground: '087666' },
    { token: 'brace', foreground: '50596C' },
    { token: 'comment', foreground: '7F8F89', fontStyle: 'italic' },
    { token: 'parameter', foreground: 'AA5727' },
    { token: 'delimiter.math', foreground: 'B9426A' },
    { token: 'number', foreground: 'B15034' },
  ],
  colors: {
    'editor.foreground': '#293345',
    'editor.background': '#FFFFFF',
    'editorLineNumber.foreground': '#9DA5B1',
    'editorLineNumber.activeForeground': '#486354',
    'editor.lineHighlightBackground': '#F6F9F8',
    'editor.selectionBackground': '#CDE8E4',
    'editorCursor.foreground': '#087666',
    'editorIndentGuide.background1': '#EFF1F4',
    'editorIndentGuide.activeBackground1': '#DBE1E1',
    'editorWidget.background': '#FFFFFF',
    'editorWidget.border': '#DBE2E2',
    'scrollbarSlider.background': '#6A79842E',
    'scrollbar.shadow': '#00000000',
  },
})

export function createEditor(el: HTMLDivElement, source: string, readOnly: boolean, size: number) {
  return monaco.editor.create(el, {
    value: source,
    language: 'latex',
    theme: 'paper',
    automaticLayout: true,
    readOnly,
    domReadOnly: readOnly,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    fontSize: size,
    lineHeight: Math.round(size * 1.72),
    fontFamily: '"IBM Plex Mono", Consolas, monospace',
    fontLigatures: false,
    lineNumbersMinChars: 3,
    folding: false,
    lineDecorationsWidth: 18,
    renderLineHighlight: 'line',
    tabSize: 2,
    wordWrap: 'on',
    wrappingIndent: 'same',
    glyphMargin: false,
    padding: { top: 18, bottom: 24 },
    smoothScrolling: true,
    renderWhitespace: 'selection',
    cursorBlinking: 'smooth',
    quickSuggestions: false,
    contextmenu: false,
    overviewRulerLanes: 0,
    overviewRulerBorder: false,
    hideCursorInOverviewRuler: true,
    scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 7, alwaysConsumeMouseWheel: false },
    stickyScroll: { enabled: false },
    bracketPairColorization: { enabled: false },
    ariaLabel: readOnly ? 'Style file' : 'LaTeX source',
    unicodeHighlight: { ambiguousCharacters: false, nonBasicASCII: false },
  })
}

export function insert(ed: Editor, name: string) {
  const sel = ed.getSelection(),
    model = ed.getModel()
  if (!sel || !model) return
  const offset = model.getOffsetAt(sel.getStartPosition())
  const [start, end] = snippets[name].split('¦')
  const chosen = model.getValueInRange(sel)
  ed.pushUndoStop()
  ed.executeEdits('snippet', [{ range: sel, text: start + chosen + end }])
  ed.pushUndoStop()
  const pos = model.getPositionAt(offset + start.replaceAll('\n', model.getEOL()).length + chosen.length)
  ed.setPosition(pos)
  ed.revealPositionInCenterIfOutsideViewport(pos)
  ed.focus()
}

export function outline(source: string) {
  const result: { level: number; name: string; line: number; num: string }[] = []
  let sec = 0,
    sub = 0
  source.split('\n').forEach((line, i) => {
    const m = line.match(/^\s*\\(sub)?section(\*)?(?:\[[^\]]*\])?\{(.+)\}\s*(?:%.*)?$/)
    if (!m) return
    if (!m[2]) {
      if (m[1]) sub++
      else {
        sec++
        sub = 0
      }
    }
    result.push({
      level: m[1] ? 1 : 0,
      name: m[3].replace(/\\label\{[^}]*\}/g, '').replace(/\\ref\{[^}]+\}/g, '↗'),
      line: i + 1,
      num: m[2] ? '' : m[1] ? sec + '.' + sub : String(sec),
    })
  })
  return result
}

export function keys(ed: Editor, build: () => void, save: () => void) {
  ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, build)
  ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, save)
  void document.fonts.load('14px "IBM Plex Mono"').then(() => monaco.editor.remeasureFonts())
}
