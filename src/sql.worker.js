import initSqlJs from 'sql.js'
import wasm from 'sql.js/dist/sql-wasm-browser.wasm?url'

self.onmessage = async ({ data }) => {
  let output = ''
  let database
  try {
    const SQL = await initSqlJs({ locateFile: () => wasm })
    database = new SQL.Database()
    if (data.input.trim()) database.run(data.input)
    for (const statement of database.iterateStatements(data.source)) {
      if (!statement.step()) continue
      if (output) output += '\n'
      output += statement.getColumnNames().join(' | ') + '\n'
      do {
        output += statement.get().map(cell => cell === null ? 'NULL' : cell instanceof Uint8Array ? '[BLOB]' : String(cell)).join(' | ') + '\n'
        if (output.length > 32768) {
          statement.free()
          self.postMessage({ status: 'limit', output: output.slice(0, 32768) })
          return
        }
      } while (statement.step())
    }
    self.postMessage({ status: 'ok', output })
  } catch (error) {
    self.postMessage({ status: database ? 'error' : 'unavailable', output, detail: String(error).slice(0, 2500) })
  } finally {
    database?.close()
  }
}
