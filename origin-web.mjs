// Shared by the public ESM entry and the packaged worker. No ambient reads.
import {normalizeLink} from './origin.mjs'
export {normalizeLink}

export const readerId = 'nijjeoomooknmkijpappafeggpoapfoi'
export const channel = 'replay-reader-v1'
export const sources = Object.freeze([
  'https://royale-replay-studio-pw.pphy96826.chatgpt.site/browser/',
  'https://pphy96826-coder.github.io/clashroyal-replay/'
].flatMap(root => [root, root + 'index.html']))

const messages = {
  install: '当前页面无法调用读取器。若已安装，请在同一浏览器窗口重新打开工坊，再点「检测连接」。首次使用请先安装读取器。',
  offline: '读取器没有接通。请在「管理扩展」中确认读取器已启用，点「重新加载」，然后刷新工坊。无需重下回放资源。',
  waking: '读取器启动超时，尚未发送对战链接。请在「管理扩展」中重新加载读取器，刷新工坊后重试。',
  permission: '请在指定的播放器主页打开，并允许读取器访问 royaleapi.com。',
  link: '请使用 RoyaleAPI 玩家对战、历史、卡组列表或单场链接。',
  locate: '单场链接缺少玩家信息，请从对应列表选择。',
  wrong_match: '来源页、对局或双方信息不一致，已停止。',
  source: '回放数据缺失或不一致，无法导入。',
  list: '未找到可确认的对战记录。',
  absent: '没有找到该场回放，请从对应历史页选择。',
  challenge: '请在 RoyaleAPI 标签页手动完成站方验证，再回播放器重试。',
  login: '请在 RoyaleAPI 标签页自行登录，再回播放器重试。',
  denied: '站方限制访问，请检查回放权限，稍后再试。',
  reading: '已有读取请求，请先完成或取消。',
  cancelled: '已取消本次读取。',
  timeout: '旧版读取器等待或读取超时。请更新读取器后重试。',
  confirm_timeout: '90 秒内没有收到确认。请重试，并在读取器标签页点击「仅允许这一次」。',
  page_timeout: 'RoyaleAPI 对战页加载超时。请确认该页能正常打开后重试。',
  more_timeout: '读取更早对战超时。可以先选择已读到的对局，或刷新列表补齐。',
  replay_timeout: '所选单场的数据返回超时，请重试这一场。',
  reader_timeout: '读取器长时间无响应，请检查扩展和 RoyaleAPI 标签页后重试。',
  changed: '对战页已关闭或切换，请重新读取。',
  connection: '读取器已断开，请检查扩展和站方标签页后重试。'
}
export function failure(code) {
  if (typeof code !== 'string' || !Object.hasOwn(messages,code)) code = 'connection'
  const err = Object.assign(new Error(messages[code]), {code})
  if (code === 'cancelled') err.name = 'AbortError'
  return err
}

// The web UI can normalize pasted links. The external protocol accepts only
// their canonical form, with no tab selectors, extra parameters or operations.
export function parseRead(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).length !== 2 || !Object.hasOwn(input,'url') ||
      !Object.hasOwn(input,'page')) throw failure('link')
  const {url,page} = input
  if (normalizeLink(url) !== url || (page !== null && normalizeLink(page) !== page))
    throw failure('link')
  const target = new URL(url)
  const replay = target.pathname === '/replay'
  if (page !== null && (!replay || new URL(page).pathname === '/replay')) throw failure('link')
  const team = target.searchParams.get('team_tags')
  const opponent = target.searchParams.get('opponent_tags')
  if (replay && !page && !team) throw failure('locate')
  const source = page || (replay ? 'https://royaleapi.com/player/'+team+'/battles' : url)
  const player = /^\/player\/([^/]+)\//.exec(new URL(source).pathname)?.[1]
  if (replay && player && team && opponent && ![team,opponent].includes(player))
    throw failure('wrong_match')
  return {url,page,source,replay}
}

export async function openLists() {
  throw new Error('网页版请安装读取器，粘贴 RoyaleAPI 链接后点击读取。')
}
const allowed = () => globalThis.window === globalThis.top && sources.includes(globalThis.location?.href)
function connectReader() {
  if (!allowed()) throw failure('permission')
  if (typeof globalThis.chrome?.runtime?.connect !== 'function') throw failure('install')
  try { return chrome.runtime.connect(readerId,{name:channel}) }
  catch { throw failure('offline') }
}

// A separate, side-effect-free probe. Only this step can retry automatically.
// Legacy readers return "link" on a status-only envelope before opening a tab.
function probe(signal,ms) {
  if (signal?.aborted) throw failure('cancelled')
  const port = connectReader()
  return new Promise((resolve,reject)=>{
    let done=false
    function finish(err,data) {
      if(done)return
      done=true
      clearTimeout(deadline)
      signal?.removeEventListener('abort',abort)
      try { port.disconnect() } catch {}
      if(err)reject(err)
      else resolve(data)
    }
    const abort=()=>finish(failure('cancelled'))
    const deadline=setTimeout(()=>finish(failure('waking')),ms)
    signal?.addEventListener('abort',abort,{once:true})
    port.onDisconnect.addListener(()=>{
      void chrome.runtime.lastError
      finish(failure('offline'))
    })
    port.onMessage.addListener(msg=>{
      if(!allowed())return finish(failure('permission'))
      if(msg?.type==='error' && msg.code==='link')return finish(null,{legacy:true})
      if(msg?.type==='reader-status-v1' && typeof msg.version==='string' &&
         /^\d{1,5}(?:\.\d{1,5}){1,3}$/.test(msg.version))return finish(null,{version:msg.version})
      finish(failure('connection'))
    })
    try { port.postMessage({type:'reader-status-v1'}) }
    catch { finish(failure('offline')) }
  })
}
let observer
export function onReaderStatus(callback) { observer=callback }
export async function inspectReader({signal}={}) {
  observer?.({checking:true})
  try {
    let info
    try { info=await probe(signal,3500) }
    catch(err) {
      if(!['offline','waking'].includes(err.code))throw err
      await new Promise(ok=>setTimeout(ok,240))
      if(signal?.aborted)throw failure('cancelled')
      info=await probe(signal,5500)
    }
    observer?.(info)
    return info
  } catch(err) {
    observer?.({error:err.code})
    throw err
  }
}
export async function readLink(value,{page=null,tabId=null,signal,onProgress,onBatch}={}) {
  if (signal?.aborted) throw failure('cancelled')
  if (tabId !== null) throw failure('link')
  const request = {url:normalizeLink(value),page:page === null ? null : normalizeLink(page)}
  parseRead(request)
  if (!allowed()) throw failure('permission')
  onProgress?.('正在连接对战读取器…')
  await inspectReader({signal})
  if (signal?.aborted) throw failure('cancelled')
  let port
  try { port=connectReader() }
  catch(err) { observer?.({error:err.code}); throw err }
  return new Promise((resolve,reject) => {
    let done = false
    const finish = (err,data) => {
      if (done) return
      done = true
      clearTimeout(timer)
      signal?.removeEventListener('abort',abort)
      try { port.disconnect() } catch {}
      if (err) reject(err)
      else resolve(data)
    }
    const abort = () => finish(failure('cancelled'))
    let timer
    const watch=ms=>{
      clearTimeout(timer)
      timer=setTimeout(()=>finish(failure('reader_timeout')),ms)
    }
    watch(15000)
    signal?.addEventListener('abort',abort,{once:true})
    port.onDisconnect.addListener(() => {
      void chrome.runtime.lastError
      if (!done) observer?.({error:'connection'})
      finish(failure('connection'))
    })
    port.onMessage.addListener(msg => {
      if (done) return
      if (!allowed()) return finish(failure('permission'))
      if (msg?.type === 'error') return finish(failure(msg.code))
      if (msg?.type === 'result') return finish(null,msg.data)
      if (msg?.type !== 'progress' || typeof msg.message !== 'string') return finish(failure('connection'))
      watch(msg.stage==='confirm'||!msg.stage?95000:56000)
      try {
        if(msg.list && !request.page && msg.list.kind==='list' && msg.list.url===request.url)
          onBatch?.(msg.list)
        onProgress?.(msg.message)
      } catch { finish(failure('cancelled')) }
    })
    try { port.postMessage(request) } catch { observer?.({error:'connection'}); finish(failure('connection')) }
  })
}
