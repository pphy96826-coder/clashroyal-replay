'use strict'
// All application resources are siblings of this worker, itself resolved via import.meta.url.
const local = file => new URL(file, self.location.href).href
async function read(name, gzip = false) {
  const r = await fetch(local(name), {credentials:'omit', redirect:'error'})
  if (!r.ok) throw new Error('Linker resource unavailable')
  if (gzip) return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text()
  return new Uint8Array(await r.arrayBuffer())
}
async function init() {
  importScripts(local('pyodide/pyodide.js'))
  const [py, zip, rules] = await Promise.all([
    loadPyodide({indexURL:local('pyodide/'), fullStdLib:false}),
    read('linker.zip'), read('rules.bin', true)
  ])
  py.FS.writeFile('/linker.zip', zip)
  const load = py.runPython("import sys\nsys.path.insert(0, '/linker.zip')\nfrom entry import load_tables\nload_tables")
  let compile
  try { compile = load(rules) } finally { load.destroy() }
  self.onmessage = ({data:{id, htmlString, seed}}) => {
    try {
      const result = JSON.parse(compile(htmlString, seed))
      self.postMessage({id, result})
    } catch {
      self.postMessage({id, error:'Invalid, incomplete or unsupported replay export'})
    }
  }
  self.postMessage({id:0})
}
init().catch(() => self.postMessage({id:0, error:'Could not load offline 270104 linker'}))
