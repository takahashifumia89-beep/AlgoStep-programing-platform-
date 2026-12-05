/// <reference types="vite/client" />
import 'monaco-editor/languages/definitions/sql/register.js'
import 'monaco-editor/languages/definitions/coffee/register.js'

import Editor, { loader } from '@monaco-editor/react'
import type * as Monaco from 'monaco-editor'
import * as editorApi from 'monaco-editor/editor/editor.api.js'

import 'monaco-editor/languages/definitions/cpp/register.js'
import 'monaco-editor/languages/definitions/csharp/register.js'
import 'monaco-editor/languages/definitions/go/register.js'
import 'monaco-editor/languages/definitions/java/register.js'
import 'monaco-editor/languages/definitions/javascript/register.js'
import 'monaco-editor/languages/definitions/kotlin/register.js'
import 'monaco-editor/languages/definitions/lua/register.js'
import 'monaco-editor/languages/definitions/typescript/register.js'
import 'monaco-editor/languages/definitions/php/register.js'
import 'monaco-editor/languages/definitions/python/register.js'
import 'monaco-editor/languages/definitions/ruby/register.js'
import 'monaco-editor/languages/definitions/rust/register.js'
import 'monaco-editor/languages/definitions/swift/register.js'

const monaco = editorApi as typeof Monaco
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker'

// Use the bundled runtime and worker; the workshop does not require an editor CDN.
Object.assign(globalThis, { MonacoEnvironment: {
  getWorker: () => new EditorWorker(),
} })
loader.config({ monaco })

export default function CodeEditor({ file, language, value, onChange, label, loading, dark }: {
  file: string; language: string; value: string; onChange: (source: string) => void; label: string; loading: string; dark: boolean
}) {
  return <Editor theme={dark ? "vs-dark" : "vs"} path={file} language={language} value={value} onChange={v=>onChange(v ?? '')}
    height="340px" loading={<p className="p-5 text-muted-ink">{loading}</p>}
    options={{ ariaLabel: label, automaticLayout: true, minimap: {enabled:false}, fontSize:14, padding:{top:16}, scrollBeyondLastLine:false, tabSize:4 }} />
}
