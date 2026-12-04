import skulpt from 'skulpt/dist/skulpt.min.js?url'
import pythonLibrary from 'skulpt/dist/skulpt-stdlib.js?url'

export type RunnableLanguage = 'python' | 'javascript'
export type RunResult = {
  status: 'ok' | 'error' | 'timeout' | 'limit' | 'unavailable'
  output: string
  detail?: string
}

export function runCode(language: RunnableLanguage, source: string, input: string, signal: AbortSignal) {
  return new Promise<RunResult>(resolve => {
    const finish = (result: RunResult) => {
      clearTimeout(timer)
      signal.removeEventListener('abort', cancel)
      worker.terminate()
      resolve(result)
    }
    const cancel = () => finish({ status: 'unavailable', output: '' })
    const worker = language === 'python'
      ? new Worker(new URL('./python.worker.js', import.meta.url))
      : new Worker(new URL('./javascript.worker.ts', import.meta.url), { type: 'module' })
    const timer = window.setTimeout(() => finish({ status: 'timeout', output: '' }), 5000)
    signal.addEventListener('abort', cancel, { once: true })
    worker.onmessage = event => finish(event.data)
    worker.onerror = () => finish({ status: 'unavailable', output: '' })
    worker.postMessage({ source, input, skulpt, pythonLibrary })
  })
}
