const standardModules = new Set(['sys', 'math', 'collections', 'itertools', 'functools', 'operator', 'heapq', 'bisect', 're', '_collections'])
const outputLimit = (3 * 1024 * 1024)

self.onmessage = async ({ data }) => {
  let output = ''
  let exceeded = false
  try {
    importScripts(data.skulpt, data.pythonLibrary)
  } catch {
    self.postMessage({ status: 'unavailable', output })
    return
  }

  const Sk = self.Sk
  const lines = data.input.replace(/\r\n?/g, '\n').split('\n')
  if (lines.at(-1) === '') lines.pop()
  let index = 0
  Sk.configure({
    __future__: Sk.python3,
    execLimit: 2000,
    output(chunk) {
      if (output.length + chunk.length > outputLimit) {
        exceeded = true
        throw new Error('Output limit exceeded')
      }
      output += chunk
    },
    inputfun() {
      if (index >= lines.length) throw new Sk.builtin.EOFError('End of input')
      return lines[index++]
    },
    read(path) {
      const module = /^(?:src\/(?:lib|builtin)\/)?([a-z_]+)\.(?:py|js)$/.exec(path)?.[1]
      if (standardModules.has(module) && Object.hasOwn(Sk.builtinFiles.files, path)) {
        return Sk.builtinFiles.files[path]
      }
      throw new Error('Module unavailable: ' + path)
    },
  })
  let result
  try {
    await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody('<stdin>', false, data.source, true))
    result = { status: 'ok', output }
  } catch (error) {
    const status = exceeded ? 'limit' : error instanceof Sk.builtin.TimeLimitError ? 'timeout' : 'error'
    result = { status, output, detail: String(error).slice(0, 2000) }
  }
  self.postMessage(result)
}
