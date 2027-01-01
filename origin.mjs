// MV3 extension page only. Based on webgen-1231/native/link_source.py and
// site-v75-verified-release/mac-worker/battle-page.js. No persistent state.
const SITE = 'https://royaleapi.com'
const LIMIT = 8 * 1024 * 1024
const PLAYER = /^[A-Z0-9]{3,20}$/
const TAG = /^[A-Z0-9]{8,20}$/
const CROWN = /^[0-3]$/
const TIME = /^\d{1,13}$/
const BATTLES = /^\/player\/([A-Z0-9]{3,20})\/battles(\/history)?$/
const FEED = /^\/decks\/(ranked|winner(?:\/crl-\d{4}-20win)?)$/
const FIELDS = {tag: TAG, team_tags: PLAYER, opponent_tags: PLAYER, team_crowns: CROWN, opponent_crowns: CROWN}
const ERRORS = {
  link: '仅支持 RoyaleAPI 单场、玩家对战、历史或指定卡组列表链接。',
  locate: '此单场链接缺少玩家信息，请从该场所在的对战页选择。',
  reading: '正在读取对战，请等待读取完成或取消。',
  challenge: '请在打开的 RoyaleAPI 标签页中手动完成验证，再重试。',
  login: '请在 RoyaleAPI 标签页中自行登录，再重试。',
  denied: '站方拒绝访问或限制请求，请检查回放权限，稍后再试。',
  absent: '这页没有该场回放，请从对应历史页选择。',
  wrong_match: '页面、对战标签或双方信息不一致，已停止读取。',
  source: '回放数据缺失或不一致，无法导入。',
  list: '未找到可确认的对战记录。',
  connection: '无法连接或标签页已关闭，请重试。',
  timeout: '读取对战超时。请检查 RoyaleAPI 标签页后重试。',
  page_timeout: 'RoyaleAPI 对战页加载超时。请在浏览器确认该页能正常打开后重试。',
  more_timeout: '读取更早对战超时。可先选择已读到的对局，或刷新列表补齐。',
  replay_timeout: '所选单场的回放数据返回超时，请重试这一场。',
  permission: '请从扩展页面打开，并允许扩展读取 royaleapi.com。',
  changed: '选中的对战页已关闭或已切换，请重新选择已打开的标签页。',
  cancelled: '读取已取消。'
}
function fail(code) {
  const error = new Error(ERRORS[code])
  error.code = code
  if (code === 'cancelled') error.name = 'AbortError'
  throw error
}
function check(ok, code = 'source') { if (!ok) fail(code) }
function parse(value) {
  check(typeof value === 'string' && value.length <= 2048, 'link')
  const input = value.trim()
  check(/^https:\/\/(?:www\.)?royaleapi\.com\/[a-z0-9_/?=&-]+$/i.test(input), 'link')
  const u = new URL(input)
  const path = u.pathname.replace(/\/$/, '')
  const player = BATTLES.exec(path)
  const replay = path === '/replay'
  check(replay || player || FEED.test(path), 'link')
  const allowed = replay ? FIELDS : player?.[2]
    ? {after: TIME, battle_type: /^[a-zA-Z0-9_-]{1,50}$/, before: TIME} : {before: TIME}
  const params = new URLSearchParams()
  check(u.search.split('&').length <= 24, 'link')
  for (const [k,v] of u.searchParams) {
    check(Object.hasOwn(allowed,k) && allowed[k].test(v) && !params.has(k), 'link')
    params.set(k,v)
  }
  if (replay) check(params.has('tag') && (!params.has('team_tags') ||
    params.get('team_tags') !== params.get('opponent_tags')), 'link')
  check(!params.has('before') || !params.has('after'), 'link')
  const query = new URLSearchParams()
  for (const k of Object.keys(allowed)) if (params.has(k)) query.set(k, params.get(k))
  return {url: SITE + path + (query.size ? '?' + query : ''), path, query, player: player?.[1], replay}
}
export function normalizeLink(url) { return parse(url).url }

// The only function serialized into the new tab. No page-supplied code, URLs,
// redirects, page-world helpers, or access to browser login data.
async function inTab(expected, op, key, query) {
  if (location.origin !== 'https://royaleapi.com' || location.href !== expected || window !== top)
    return {error:'wrong_match'}
  const slot = Symbol.for('replay-reader.' + key)
  if (op === 'stop') { globalThis[slot]?.abort(); return {} }
  const challenge = /just a moment|attention required|verify you are human|请稍候|正在验证/i
  if (challenge.test(document.title)) return {error:'challenge'}
  if (op === 'current') return {confirmed:true}
  if (op === 'page') {
    // Wait for the parsed document, not all images, ads and subframes.
    if (document.readyState === 'loading') return {waiting:true}
    const root = document.getElementById('scrolling_battle_container') || document
    const rows = root.querySelectorAll('div.battle[data-timestamp]')
    if (!rows.length) {
      if (document.querySelector('form[action^="/login"]')) return {error:'login'}
      if (document.readyState !== 'complete') return {waiting:true}
      return {error:'list'}
    }
    if (rows.length > 100) return {error:'list'}
    const parts = []
    let size = 0
    for (const row of rows) {
      // Login and form controls have no role in public battle rows.
      if (row.querySelector('form,input,textarea,select,iframe,object,embed')) return {error:'list'}
      const part = row.outerHTML
      if ((size += part.length) > 8388608) return {error:'list'}
      parts.push(part)
    }
    const pages = []
    for (const a of document.querySelectorAll('a[href*="/battles/history?"]')) {
      const path = a.getAttribute('href')
      if (path.length <= 2048 && pages.length < 100) pages.push(path)
    }
    return {body:parts.join('\n'), pages}
  }
  let url
  if (op === 'scroll' && /^\/player\/[A-Z0-9]{3,20}\/battles$/.test(location.pathname)
      && /^\d{1,11}$/.test(query)) url = location.pathname + '/scroll/' + query + '/type/all'
  else if (op === 'replay' && /^tag=[A-Z0-9]{8,20}&team_tags=[A-Z0-9]{3,20}&opponent_tags=[A-Z0-9]{3,20}&team_crowns=[0-3]&opponent_crowns=[0-3]$/.test(query))
    url = '/data/replay?' + query + '&' + new URLSearchParams({referrer_path:expected})
  else return {error:'link'}
  const controller = new AbortController()
  globalThis[slot] = controller
  const timer = setTimeout(() => controller.abort(), 45000)
  try {
    // Absolute URL also ignores a hostile <base> in the document.
    const response = await fetch('https://royaleapi.com' + url, {
      mode:'same-origin', redirect:'manual', signal:controller.signal,
      headers:op === 'replay' ? {'X-Requested-With':'XMLHttpRequest'} : {}
    })
    const status = response.status
    if (response.headers.get('cf-mitigated') === 'challenge') return {error:'challenge'}
    if (status === 401) return {error:'login'}
    if (status === 404) return {error:'absent'}
    if (response.type === 'opaqueredirect') return {error:'denied'}
    const reader = response.body?.getReader()
    const decoder = new TextDecoder('utf-8',{fatal:true})
    let body = '', size = 0
    while (reader) {
      const {value,done} = await reader.read()
      if (done) break
      if ((size += value.byteLength) > 8388608) {
        controller.abort()
        return {error:'source'}
      }
      body += decoder.decode(value,{stream:true})
    }
    body += decoder.decode()
    if (location.href !== expected) return {error:'wrong_match'}
    if (challenge.test(body.match(/<title[^>]*>([^<]{0,200})/i)?.[1] || '')) return {error:'challenge'}
    if (status === 403 || status === 429) return {error:'denied'}
    return status === 200 ? {body} : {error:'connection'}
  } catch {
    return {error:controller.signal.aborted ? 'timeout' : 'connection'}
  } finally {
    clearTimeout(timer)
    delete globalThis[slot]
  }
}

// Read only in a detached, scripting-disabled document. No nodes from this
// document are ever adopted, inserted, styled, displayed or sent to a worker.
function inert(html) {
  const isolated = new DOMParser().parseFromString('<!doctype html><body>'+html,'text/html')
  check(!isolated.defaultView && isolated.body)
  return isolated
}
const all = (node, selector) => [...node.querySelectorAll(selector)]
function one(node, selector) {
  const found = node.querySelectorAll(selector)
  check(found.length === 1)
  return found[0]
}
const clean = s => (s || '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ')
  .replace(/\s+/g,' ').trim().slice(0,100)
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const id = s => (s || '').trim().replace(/^#/,'').toUpperCase()
const ids = s => (s || '').split(',').map(id)
function rowInfo(row) {
  const time = Number(row.dataset.timestamp)
  check(time > 0 && time < 1e11 && /^\d+(?:\.\d+)?$/.test(row.dataset.timestamp), 'list')
  const mode = clean(row.querySelector('.game_mode_header')?.textContent)
  row.querySelectorAll('.battle_replay').forEach(n => n.remove())
  const players = []
  for (const a of all(row, 'a.player_name_header')) {
    const tag = /^\/player\/([A-Z0-9]{3,20})(?:\/battles)?\/?$/i.exec(a.getAttribute('href'))?.[1]?.toUpperCase()
    if (!tag) continue
    const name = clean([...a.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' '))
    players.push({tag,name:name || tag})
  }
  const buttons = all(row,'button.replay_button[data-replay]')
  check(buttons.length <= 1, 'wrong_match')
  const info = {url:null,tag:null,playable:false,time,mode,score:'',reason:'站方未提供回放'}
  if (!buttons.length) {
    if (![2,3,4,6].includes(players.length)) return null
    if (players[0].tag !== players[1].tag && players.length % 2 === 0 &&
        players.every((p,i) => p.tag === players[i%2].tag && p.name === players[i%2].name)) players.length = 2
    if (players.length > 4) return null
    info.team = players[0].name
    info.opponent = players.slice(1).map(p => p.name).join(' & ')
  } else {
    const b = buttons[0].dataset
    const tag = id(b.replay), left = ids(b.teamTags), right = ids(b.opponentTags)
    check(TAG.test(tag) && [left,right].every(v => v.length <= 4 && v.every(t => PLAYER.test(t))), 'list')
    if (row.dataset.replayTag) check(id(row.dataset.replayTag) === tag,'wrong_match')
    const names = tags => tags.map(t => players.find(p => p.tag === t)?.name || t).join(' & ')
    Object.assign(info,{tag,team:names(left),opponent:names(right),reason:'暂不支持此模式'})
    if (left.length === 1 && right.length === 1 && left[0] !== right[0] &&
        row.querySelectorAll('[id^="deck_"]').length === 2 && (!b.draft || b.draft === '0') &&
        CROWN.test(b.teamCrowns) && CROWN.test(b.opponentCrowns)) {
      const query = new URLSearchParams({tag,team_tags:left[0],opponent_tags:right[0],
        team_crowns:b.teamCrowns,opponent_crowns:b.opponentCrowns})
      Object.assign(info,{url:SITE+'/replay?'+query,playable:true,reason:'',score:b.teamCrowns+' ∶ '+b.opponentCrowns})
    }
  }
  info.title = [info.team,info.score || 'vs',info.opponent,mode].filter(Boolean).join(' ')
  const key = info.tag || [time,...players.map(p=>p.tag)].join('-')
  return {key,info,row,players}
}
function links(page, paths) {
  const result = {next:null,previous:null}
  if (!page.path.endsWith('/history')) return result
  for (const path of paths) {
    try {
      const to = parse(path.startsWith('/') ? SITE + path : path)
      if (to.path !== page.path || to.url === page.url ||
          to.query.get('battle_type') !== page.query.get('battle_type')) continue
      if (to.query.has('before')) result.next = to.url
      if (to.query.has('after')) result.previous = to.url
    } catch { /* ignore unrelated links */ }
  }
  return result
}

const CARD = /^[a-z0-9][a-z0-9_-]{0,79}$/
const baseCard = key => key.replace(/-(ev\d+|hero)$/,'')
function samePair(a,b) { return a.length === b.length && a.every((v,i) => v === b[i]) }
function profile(match, wanted, page) {
  const {info,row,players} = match
  check(info.playable)
  const {query} = parse(info.url)
  for (const [k,v] of wanted.query) check(query.get(k) === v, 'wrong_match')
  const tags = [query.get('team_tags'),query.get('opponent_tags')]
  check(samePair(players.map(p => p.tag),tags) && (!page.player || tags.includes(page.player)), 'wrong_match')
  const segments = all(row,'.team-segment')
  check(segments.length === 2 && row.querySelectorAll('[data-player-tag]').length === 2)
  for (const [i,segment] of segments.entries()) {
    const node = one(segment,'[data-player-tag]')
    check(id(node.dataset.playerTag) === tags[i] && node.contains(one(segment,'a.player_name_header')), 'wrong_match')
  }
  const score = clean(one(row,'.result_header').textContent)
  check(score.replace(/\s/g,'') === query.get('team_crowns')+'-'+query.get('opponent_crowns'),'wrong_match')
  check(!row.querySelector('[data-x], [data-ability], [data-card], [id="royaleapi-replay-export"], meta[property="og:url"]'))
  const type = row.dataset.battleType
  check(/^[\w-]{1,64}$/.test(type || ''))
  check(row.classList.contains('battle_list_battle') && id(row.dataset.replayTag) === info.tag,'wrong_match')
  const result = clean(row.querySelector('.win_loss .label')?.textContent)
  const grids = all(row,'div.padded.grid[id^="deck_"]')
  const hp = all(row,'.hp-popup')
  const towers = all(row,'.deck_tower_card__container')
  check(grids.length === 2 && hp.length === 2 && towers.length === 2)
  const leaks = all(row,'.value').map(e => clean(e.textContent).match(/^(?:Elixir Leaked|Elixir perdido)\s*(\d+(?:\.\d+)?)$/i)?.[1]).filter(Boolean)
  const cards = []
  const decks = grids.map((grid,i) => {
    const images = all(grid,'img[data-card-key]'), levels = all(grid,'.card-level')
    const keys = images.map(img => img.dataset.cardKey)
    const base = new Set(keys.map(baseCard))
    check(images.length === 8 && levels.length === 8 && keys.every(k => CARD.test(k)) && base.size === 8)
    cards.push(base)
    check(samePair([...keys].sort(),grid.id.slice(5).split(',').sort()),'wrong_match')
    check(segments[i].contains(grid))
    const inside = el => segments[i].contains(el) && (grid.compareDocumentPosition(el) & 4)
    check(inside(hp[i]) && inside(towers[i]))
    const copies = []
    for (const el of all(row,'[href*="copyDeck?"],[data-qrcode*="copyDeck?"]')) {
      if (!inside(el)) continue
      for (const attr of ['href','data-qrcode']) {
        const value = el.getAttribute(attr)
        if (!value?.includes('copyDeck?')) continue
        let decoded
        try { decoded = decodeURIComponent(value) } catch { fail('source') }
        const deck = decoded.match(/[?&]deck=((?:2[678]\d{6};){7}2[678]\d{6})(?:&|$)/)?.[1]
        check(deck && new Set(deck.split(';')).size === 8 && decoded.split('deck=').length === 2)
        copies.push(deck)
      }
    }
    check(new Set(copies).size === 1)
    const tower = /^\/card\/([a-z0-9-]{1,80})$/.exec(towers[i].closest('a')?.getAttribute('href') || '')?.[1]
    const level = clean(towers[i].querySelector('.level')?.textContent).match(/(?:^|\D)([1-9]\d?)$/)?.[1]
    check(tower && level)
    const health = ['king','princess0','princess1','total'].map(k => {
      const v = hp[i].getAttribute('data-'+k)
      check(/^\d{1,6}$/.test(v))
      return 'data-'+k+'="'+v+'"'
    })
    const portraits = images.map((img,j) => {
      const n = clean(levels[j].textContent).match(/(?:^|\D)([1-9]\d?)$/)?.[1]
      check(n && img.parentElement.parentElement.contains(levels[j]))
      return '<img data-card-key="'+keys[j]+'" alt="'+esc(clean(img.alt))+'"><div class="card-level">Lvl '+n+'</div>'
    })
    return '<div class="team-segment"><div data-player-tag="'+tags[i]+'"><a class="player_name_header" href="/player/'+tags[i]+'/battles">'+esc(players[i].name)+'</a></div>\n'+
      '<div class="ui padded grid" id="deck_'+keys.join(',')+'">'+portraits.join('')+'</div>\n'+
      '<a href="/card/'+tower+'"><div class="deck_tower_card__container"><div class="level"><div>Lvl '+level+'</div></div></div></a>\n'+
      (leaks.length === 2 ? '<div class="value"><span>Elixir Leaked</span>'+leaks[i]+'</div>' : '')+
      '<span class="hp-popup" '+health.join(' ')+'></span>\n'+
      '<div data-qrcode="clashroyale://copyDeck?deck='+copies[0]+'"></div></div>'
  })
  const body = '<div class="battle battle_list_battle" data-battle-type="'+type+'" data-timestamp="'+info.time+'" data-replay-tag="'+info.tag+'">'+
    '<div class="win_loss item"><div class="ribbon label">'+esc(result)+'</div></div>'+
    '<div class="game_mode_header">'+esc(info.mode)+'</div>'+
    '<div class="result_header"><img class="battle_crown">'+query.get('team_crowns')+' - '+query.get('opponent_crowns')+'<img class="battle_crown"></div>\n'+
    decks.join('\n')+'\n<button class="replay_button" data-replay="'+info.tag+'" data-team-tags="'+tags[0]+'" data-opponent-tags="'+tags[1]+
    '" data-team-crowns="'+query.get('team_crowns')+'" data-opponent-crowns="'+query.get('opponent_crowns')+'"></button></div>'
  return {query,body,cards,info}
}
function exportReplay(data, page, response, displayed=null) {
  const {query,body,cards,info} = data
  let dom
  if(displayed){
    dom=displayed.ownerDocument.createDocumentFragment()
    dom.append(displayed)
  }else{
    let reply
    try { reply = JSON.parse(response) } catch { fail('source') }
    check(typeof reply?.html === 'string')
    if (/Replay not found/i.test(reply.html)) fail('absent')
    if (/requires login|login required|log in to|href=["']\/login(?:[/?#"'])/i.test(reply.html)) fail('login')
    if (!reply.success && /special access/i.test(reply.html)) fail('denied')
    check(reply.success === true || reply.success === 1)
    dom = inert(reply.html)
  }
  const replay = one(dom,'.battle_replay')
  check(id(replay.dataset.tag) === info.tag,'wrong_match')
  check(!dom.querySelector('div.battle[data-timestamp], [data-replay], [id^="deck_"], [id="royaleapi-replay-export"], meta[property="og:url"]'))
  const end = clean(one(replay,'.end_time').textContent)
  check(/^\d{1,3}:[0-5]\d$/.test(end))
  const markers = all(dom,'[data-x]')
  check(markers.length && markers.length <= 1000)
  const icons = [new Set(),new Set()], ticks = [], positions = [], orientation = new Set()
  const timeline = [one(replay,'.replay_team.team'),one(replay,'.replay_team.opponent')]
  const stats = all(replay,'.replay_stats'), arena = one(replay,'.markers')
  check(stats.length === 2 && all(replay,'.replay_team').length === 2)
  const containers = [...timeline,arena,...stats]
  const groups = containers.map(() => [])
  const events = all(dom,'[data-card],[data-x],[data-y],[data-c],[data-i],[data-ability],[data-t],[data-s]')
  check(events.length <= 2020)
  let previousTick = -1
  for (const e of events) {
    check(replay.contains(e))
    const {card,s,t,ability,x,y,c,i} = e.dataset
    const attrs = names => names.filter(n => e.dataset[n] !== undefined)
      .map(n => ' data-'+n+'="'+esc(e.dataset[n])+'"').join('')
    if (t !== undefined) check(/^\d{1,4}$/.test(t) && Number(t) < 6600)
    if (card !== undefined) {
      check(e.localName === 'img' && ['blue','red'].includes(s) && x === undefined && i === undefined && y === undefined && c === undefined)
      const side = s === 'blue' ? 0 : 1
      const group = t ? side : 3+side
      check(containers[group].contains(e) && e.classList.contains('replay_card'))
      check(t ? /^[01]$/.test(ability) : ability === undefined)
      if (ability === '1') check(t && card === '_invalid')
      else check(cards[side].has(card),'wrong_match')
      if (t) ticks.push([t,side,card].join(':'))
      else { check(!icons[side].has(card)); icons[side].add(card) }
      groups[group].push('<img class="replay_card"'+attrs(['card','s','t','ability'])+'>')
      continue
    }
    check(e.localName === 'div' && t && ['t','o'].includes(s) && ability === undefined)
    const side = s === 't' ? 0 : 1
    const color = side === 0 ? 'blue' : 'red'
    check(arena.contains(e) && e.classList.contains('marker') && e.classList.contains(color))
    check(/^[01]$/.test(i) && Number(t) >= previousTick)
    previousTick = Number(t)
    orientation.add(i)
    if (c === '_invalid') check(x === 'None' && y === 'None')
    else check(cards[side].has(c) && /^\d{1,5}$/.test(x) && /^\d{1,5}$/.test(y))
    positions.push([t,side,c].join(':'))
    groups[2].push('<div class="'+color+' marker"'+attrs(['x','y','c','t','i','s'])+'></div>')
  }
  const fields = ['replay_team team','replay_team opponent','markers','replay_stats','replay_stats']
    .map((name,index) => '<div class="'+name+'">'+groups[index].join('')+'</div>')
  check(orientation.size === 1 && icons.every(set => set.size === 8) && ticks.length === markers.length)
  for (const side of [0,1]) {
    const bySide = key => key.split(':')[1] === String(side)
    const ordered = positions.filter(bySide)
    check(samePair(ticks.filter(bySide),ordered),'wrong_match')
    check(new Set(ordered.map(key => key.split(':')[0])).size === ordered.length)
  }
  const meta = {
    schema:'royaleapi-replay-export.v1', exported_at:new Date().toISOString(), page_url:page.url,
    acquisition:displayed?'displayed-replay':'site-response',
    request:SITE+'/data/replay?'+query+'&'+new URLSearchParams({referrer_path:page.url}), replay_tag:info.tag,
    team_tags:[query.get('team_tags')], opponent_tags:[query.get('opponent_tags')],
    team_names:[info.team], opponent_names:[info.opponent],
    team_crowns:query.get('team_crowns'), opponent_crowns:query.get('opponent_crowns'),
    battle_timestamp:info.time, game_mode:info.mode, action_markers:markers.length, deck_grids:2
  }
  // Only a generated JSON data block and a fixed vocabulary of escaped fields
  // reach the offline parser. Never concatenate a site fragment into the export.
  const html = '<!DOCTYPE html>\n<html><head><meta charset="utf-8">\n'+
    '<meta property="og:url" content="'+esc(info.url)+'">\n<title>'+esc(info.title)+'</title>\n'+
    '<script type="application/json" id="royaleapi-replay-export">'+JSON.stringify(meta).replaceAll('<','\\u003c')+'</script>\n'+
    '</head><body><a href="/replay?'+esc(query)+'"></a>\n'+body+'\n'+
    '<div class="battle_replay" data-tag="'+info.tag+'"><div class="end_time">'+end+'</div>\n'+
    fields.join('\n')+'</div>\n</body></html>\n'
  check(new TextEncoder().encode(html).length <= LIMIT)
  return {kind:'replay', url:info.url, tag:info.tag, html}
}

let held = null
function checkSignal(signal) { if (signal?.aborted) fail('cancelled') }
// Called only on the user's explicit tab selection. Return neither tab titles
// nor arbitrary URLs, and never navigate, close, or reload a selected tab.
function publicListTab(tab) {
  if (!(Number.isInteger(tab?.id) && tab.id>=0) || tab.discarded || tab.pendingUrl ||
      tab.status!=='complete' || !tab.url?.startsWith(SITE+'/')) return null
  try {
    const page=parse(tab.url)
    if (page.replay) return null
    return {id:tab.id,url:page.url}
  } catch { return null }
}
export async function openLists() {
  let rows
  try {
    rows=await chrome.tabs.query({url:SITE+'/*',currentWindow:true})
  } catch {fail('permission')}
  return rows.map(publicListTab).filter(Boolean)
}

async function collect(page, wanted, signal, progress, selected, onBatch) {
  const started = performance.now(), key = crypto.randomUUID()
  let tabId, documentId, fresh = false, preserve = false, pending = false
  const tab = async () => {
    try { return await chrome.tabs.get(tabId) } catch { return null }
  }
  function verify(tab) {
    check(tab,'connection')
    for (const url of [tab.pendingUrl,tab.url]) {
      if (!url) continue
      if (/^https:\/\/royaleapi\.com\/login(?:[/?#]|$)/.test(url)) fail('login')
      // The site may temporarily append a verification query. Never pass
      // that query to an injection, request, progress report or retry.
      if (url.startsWith(page.url + (page.query.size ? '&' : '?') + '__cf_chl_')) fail('challenge')
      check(url === page.url,'wrong_match')
    }
  }
  async function exec(op, query = '') {
    // After a response query the current top frame, even on a same-URL
    // reload. A previous document could be cached and no longer visible.
    const target = documentId && op!=='current' ? {tabId,documentIds:[documentId]} : {tabId,frameIds:[0]}
    const [entry] = await chrome.scripting.executeScript({
      target, world:'ISOLATED', injectImmediately:true, func:inTab, args:[page.url,op,key,query]
    })
    check(entry?.frameId === 0 && entry.documentId && entry.result,'connection')
    documentId ??= entry.documentId
    check(entry.documentId === documentId,'changed')
    if (entry.result.error) fail(entry.result.error)
    return entry.result
  }
  async function read(op,query) {
    checkSignal(signal)
    verify(await tab())
    checkSignal(signal)
    let abort, timer
    const code = op==='scroll'?'more_timeout':op==='replay'?'replay_timeout':'page_timeout'
    try {
      pending = true
      const cancelled = new Promise((_,reject) => {
        abort = () => reject(new DOMException('读取已取消。','AbortError'))
        signal?.addEventListener('abort',abort,{once:true})
      })
      const deadline = new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Object.assign(new Error(ERRORS[code]),{code})),op==='page'?12000:46000)
      })
      const result = await Promise.race([exec(op,query),cancelled,deadline])
      pending = false
      const current = await tab()
      verify(current)
      // Loading a subframe or another resource can toggle Tab.status during
      // an otherwise successful scroll or replay fetch. Bind the response to
      // the original live document, not to the tab spinner.
      check(current.url === page.url && !current.pendingUrl,'changed')
      checkSignal(signal)
      check((await Promise.race([exec('current'),cancelled,deadline])).confirmed === true,'changed')
      checkSignal(signal)
      return result
    } catch(error) {
      if(error?.code==='timeout')fail(code)
      throw error
    } finally { clearTimeout(timer);signal?.removeEventListener('abort',abort) }
  }
  try {
    progress(selected===null?'正在打开 RoyaleAPI 对战页…':'正在读取你选择的对战页…')
    checkSignal(signal)
    if (selected!==null) {
      check(Number.isInteger(selected)&&selected>=0,'changed')
      tabId=selected
      const previous=await tab()
      check(publicListTab(previous)?.url===page.url,'changed')
      // Preserve benign trailing && or query order in the exact referrer.
      page={...page,url:previous.url}
    } else if (held?.url === page.url) {
      tabId = held.tabId
      const previous = await tab()
      held = null
      if (previous?.url?.startsWith(page.url + (page.query.size ? '&' : '?') + '__cf_chl_')) fail('challenge')
      if (previous?.url !== page.url || previous.pendingUrl) tabId = undefined
      checkSignal(signal)
    }
    if (tabId === undefined) {
      checkSignal(signal)
      tabId = (await chrome.tabs.create({url:page.url,active:!onBatch})).id
      fresh = true
    } else if(selected===null && !onBatch) await chrome.tabs.update(tabId,{active:true})
    let first
    for (;;) {
      checkSignal(signal)
      const current = await tab()
      verify(current)
      if (current.url === page.url && !current.pendingUrl) {
        if (!first) progress('正在读取对战列表…')
        first = await read('page')
        if (!first.waiting) break
      }
      check(performance.now()-started < 45000,'page_timeout')
      await new Promise(resolve => setTimeout(resolve,125))
    }
    const battles = new Map()
    const snapshot = () => ({kind:'list',url:normalizeLink(page.url),...(selected===null?{}:{tabId}),
      battles:[...battles.values()].sort((a,b)=>b.time-a.time),...links(page,first.pages)})
    let shown=0
    let body = first.body, before = Infinity, batches = 0
    const scroll = page.player && page.path.endsWith('/battles')
    while (true) {
      const dom = inert(body)
      if (dom.querySelector('form[action^="/login"]')) fail('login')
      check(!dom.querySelector('title'),'list')
      const rows = all(dom,'div.battle[data-timestamp]')
      check(rows.length && rows.length <= 100,'list')
      let next = Infinity, match
      for (const row of rows) {
        next = Math.min(next,Math.floor(Number(row.dataset.timestamp)))
        // A replay the user already opened can contain a second copy of
        // markers, player labels, etc. Work exclusively on the detached copy.
        const opened=all(row,'div.battle_replay')
        for(const fragment of opened)fragment.remove()
        const item = rowInfo(row)
        if (!item) continue
        const prior = battles.get(item.key)
        if (prior) {
          check(prior.time === item.info.time && prior.url === item.info.url && prior.title === item.info.title,'wrong_match')
          continue
        }
        battles.set(item.key,item.info)
        check(battles.size <= 100,'list')
        if (wanted && item.info.tag === wanted.query.get('tag')) {
          check(opened.length<=1,'wrong_match')
          const displayed=opened[0]
          if(displayed?.hasAttribute('data-tag'))check(id(displayed.dataset.tag)===item.info.tag,'wrong_match')
          if(displayed?.querySelector('[data-t],[data-x],[data-card]'))item.displayed=displayed
          match=item
        }
      }
      if (match) {
        const data = profile(match,wanted,page)
        if(match.displayed){
          progress('正在核对已展开的回放…')
          return exportReplay(data,parse(page.url),null,match.displayed)
        }
        progress('正在读取所选单场回放…')
        const reply = await read('replay',data.query.toString())
        // The displayed history URL can end in empty '&' components. Site
        // requests use the precise referrer. Archives use the canonical URL
        // so strict parsers can validate every actual key/value pair.
        return exportReplay(data,parse(page.url),reply.body)
      }
      if (!scroll) break
      check(next > 0 && next < before && ++batches <= 100,'list')
      if (!wanted && onBatch && battles.size>shown) {
        onBatch(snapshot())
        shown=battles.size
      }
      check(performance.now()-started < 130000,'more_timeout')
      before = next
      progress('正在读取更早对战，已找到 '+battles.size+' 场…')
      body = (await read('scroll',String(before))).body
      if (!body.trim()) break
    }
    if (wanted) fail('absent')
    check(battles.size,'list')
    return snapshot()
  } catch (error) {
    if (signal?.aborted) {
      if (pending && documentId) await exec('stop').catch(() => {})
      fail('cancelled')
    }
    if (['login','challenge','denied'].includes(error.code)) {
      preserve = true
      if(selected===null)held = {tabId,url:page.url}
      if(error.code==='login'||error.code==='challenge'){
        const current=await tab()
        const target=current?.pendingUrl||current?.url||''
        if(target===page.url||target.startsWith(page.url+(page.query.size?'&':'?')+'__cf_chl_')||
          /^https:\/\/royaleapi\.com\/login(?:[/?#]|$)/.test(target))
          await chrome.tabs.update(tabId,{active:true}).catch(()=>{})
      }
    }
    if (Object.hasOwn(ERRORS,error.code)) throw error
    fail('connection')
  } finally {
    // Never close a pre-existing, manually held, pinned, or repurposed tab.
    if (fresh && !preserve) {
      const current = await tab()
      const untouched = current && (current.url === page.url && !current.pendingUrl ||
        !current.url && current.pendingUrl === page.url)
      if (untouched && !current.pinned)
        await chrome.tabs.remove(tabId).catch(() => {})
    }
  }
}

export async function readLink(url,{page=null, tabId=null, signal, onProgress, onBatch}={}) {
  checkSignal(signal)
  const input = parse(url)
  let source = input
  if (page !== null) {
    source = parse(page)
    check(input.replay && !source.replay,'link')
    const team = input.query.get('team_tags'), opponent = input.query.get('opponent_tags')
    if (source.player && team && opponent) check([team,opponent].includes(source.player),'wrong_match')
  } else if (input.replay) {
    check(input.query.has('team_tags'),'locate')
    source = parse(SITE+'/player/'+input.query.get('team_tags')+'/battles')
  }
  check(globalThis.chrome?.scripting?.executeScript && chrome.tabs?.create && globalThis.navigator?.locks,'permission')
  return navigator.locks.request('royaleapi-origin-read',{ifAvailable:true}, lock => {
    check(lock,'reading')
    return collect(source,input.replay ? input : null,signal,msg => onProgress?.(msg),tabId,onBatch)
  })
}
