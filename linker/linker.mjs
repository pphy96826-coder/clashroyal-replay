// A classic dedicated worker isolates the Python heap and never renders the input.
const workerURL = new URL('./bind.js', import.meta.url)
const limit = 8 * 1024 * 1024
export async function createLinker() {
  const worker = new Worker(workerURL, {name: 'replay-linker-270104'})
  const pending = new Map()
  let closed = false, seq = 0

  function close(reason = 'Linker closed') {
    if (closed) return
    closed = true
    worker.terminate()
    for (const p of pending.values()) {
      clearTimeout(p.timer)
      p.reject(new Error(reason))
    }
    pending.clear()
  }
  function wait(id) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => close('Linker timeout'), id ? 30000 : 60000)
      pending.set(id, {resolve, reject, timer})
    })
  }
  worker.onerror = worker.onmessageerror = () => close('Linker worker failed')
  worker.onmessage = ({data: {id, error, result}}) => {
    const p = pending.get(id)
    if (!p) return
    if (!id && error) return close(error)
    clearTimeout(p.timer)
    pending.delete(id)
    if (error) p.reject(new Error(error))
    else p.resolve(result)
  }
  await wait(0)
  return {
    async prepare(htmlString, seed = 12346) {
      if (closed) throw new Error('Linker closed')
      if (typeof htmlString !== 'string' || !htmlString || htmlString.length > limit ||
          (htmlString.isWellFormed ? !htmlString.isWellFormed() : /[\uD800-\uDFFF]/u.test(htmlString)) ||
          new TextEncoder().encode(htmlString).length > limit)
        throw new TypeError('Invalid HTML input')
      if (!Number.isInteger(seed) || seed < 1 || seed > 2147483647)
        throw new RangeError('Invalid local seed')
      const id = ++seq
      const response = wait(id)
      worker.postMessage({id, htmlString, seed})
      return response
    },
    close() { close() }
  }
}
