import { getQuickJS, shouldInterruptAfterDeadline } from 'quickjs-emscripten'
import { compile } from 'coffeescript/lib/coffeescript-browser-compiler-modern/coffeescript.js'
import { transform } from 'sucrase'
import type { RunResult } from './runCode'

self.onmessage = async ({ data }: MessageEvent<{ source: string; input: string; language: string }>) => {
  let source = data.source
  if (data.language === 'typescript' || data.language === 'coffeescript') {
    try {
      source = data.language === 'coffeescript' ? compile(source, { bare: true }) : transform(source, { transforms: ['typescript'] }).code
    } catch (error) {
      self.postMessage({ status: 'error', output: '', detail: String(error).slice(0, 2500) })
      return
    }
  }
  let output = ''
  let result: RunResult
  try {
    const quickjs = await getQuickJS()
    const runtime = quickjs.newRuntime()
    runtime.setMemoryLimit(64 * 1024 * 1024)
    const deadline = Date.now() + 2000
    runtime.setInterruptHandler(shouldInterruptAfterDeadline(deadline))
    const vm = runtime.newContext()
    let exceeded = false
    try {
      const write = vm.newFunction('write', value => {
        const line = vm.getString(value)
        exceeded ||= output.length + line.length > (3 * 1024 * 1024)
        if (exceeded) throw new Error('Output limit exceeded')
        output += line
      })
      vm.setProp(vm.global, '__write', write)
      write.dispose()
      const stdin = vm.newString(data.input)
      vm.setProp(vm.global, 'stdin', stdin)
      stdin.dispose()
      vm.unwrapResult(vm.evalCode(`
        const readLine = (() => {
          const lines = stdin.replace(/\\r\\n?/g, '\\n').split('\\n');
          if (lines.at(-1) === '') lines.pop();
          let index = 0;
          return () => lines[index++] ?? null;
        })();
        const console = (() => {
          const write = globalThis.__write;
          const log = (...values) => write(values.map(value => String(value)).join(' ') + '\\n');
          return { log, info: log, warn: log, error: log };
        })();
        delete globalThis.__write;
      `, 'algostep.js')).dispose()
      const evaluation = vm.evalCode(source, data.language === 'typescript' ? 'main.ts' : data.language === 'coffeescript' ? 'main.coffee' : 'main.js')
      if (evaluation.error) {
        const error = vm.dump(evaluation.error)
        evaluation.error.dispose()
        result = { status: 'error', output, detail: String(error?.message ?? error) }
      } else {
        evaluation.value.dispose()
        result = { status: 'ok', output }
      }
      if (exceeded) result = { status: 'limit', output }
      else if (Date.now() >= deadline && result.status === 'error') result = { status: 'timeout', output }
    } finally {
      vm.dispose()
      runtime.dispose()
    }
  } catch {
    result = { status: 'unavailable', output }
  }
  self.postMessage(result)
}
