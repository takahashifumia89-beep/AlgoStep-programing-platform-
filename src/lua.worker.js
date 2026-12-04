import { lua, lauxlib, lualib, to_luastring, to_jsstring } from 'fengari'

self.onmessage = ({ data: { source, input } }) => {
  const state = lauxlib.luaL_newstate()
  const lines = input.replace(/\r\n?/g, '\n').split('\n')
  if (lines.at(-1) === '') lines.pop()
  let output = '', offset = 0, limited = false, timedOut = false
  const deadline = Date.now() + 1800
  try {
    const modules = { _G: lualib.luaopen_base, math: lualib.luaopen_math, string: lualib.luaopen_string, table: lualib.luaopen_table, utf8: lualib.luaopen_utf8 }
    for (const [name, open] of Object.entries(modules)) {
      lauxlib.luaL_requiref(state, to_luastring(name), open, true)
      lua.lua_pop(state, 1)
    }
    for (const name of ['loadfile', 'dofile', 'load', 'collectgarbage']) {
      lua.lua_pushnil(state)
      lua.lua_setglobal(state, to_luastring(name))
    }
    lua.lua_pushjsfunction(state, vm => {
      if (offset >= lines.length) lua.lua_pushnil(vm)
      else lua.lua_pushstring(vm, to_luastring(lines[offset++]))
      return 1
    })
    lua.lua_setglobal(state, to_luastring('readLine'))
    lua.lua_pushjsfunction(state, vm => {
      const values = []
      const count = lua.lua_gettop(vm)
      for (let i = 1; i <= count; i++) {
        values.push(to_jsstring(lauxlib.luaL_tolstring(vm, i)))
        lua.lua_pop(vm, 1)
      }
      const line = values.join('\t') + '\n'
      if (output.length + line.length > 128 * 1024) {
        limited = true
        return lauxlib.luaL_error(vm, to_luastring('Output limit exceeded'))
      }
      output += line
      return 0
    })
    lua.lua_setglobal(state, to_luastring('print'))
    lua.lua_sethook(state, vm => {
      if (Date.now() > deadline) {
        timedOut = true
        lauxlib.luaL_error(vm, to_luastring('Time limit exceeded'))
      }
    }, lua.LUA_MASKCOUNT, 5000)
    const loaded = lauxlib.luaL_loadstring(state, to_luastring(source))
    const status = loaded === lua.LUA_OK ? lua.lua_pcall(state, 0, 0, 0) : loaded
    const detail = status === lua.LUA_OK ? undefined : lua.lua_tojsstring(state, -1)?.slice(0, 2500)
    self.postMessage({ status: timedOut ? 'timeout' : limited ? 'limit' : status === lua.LUA_OK ? 'ok' : 'error', output, detail })
  } catch {
    self.postMessage({ status: 'unavailable', output })
  } finally {
    lua.lua_close(state)
  }
}
