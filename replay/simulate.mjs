// Browser-only bridge for 17.456.270104. Only the linker reads HTML. The
// simulator sees an opening wire and ordered inputs, never the page outcome.
const SEEDS = [12346, 1, 2, 3, 4, 5, 6, 7, 36, 19, 26, 3204]
const LIMIT = 8000
const held = id => id === 27000007 || id === 28000006
const integer = (v, min, max) => Number.isSafeInteger(v) && v >= min && v <= max
const equal = (a,b) => Array.isArray(a) && a.length === b.length && b.every((v,i) => a[i] === v)
function check(ok, message) {
  if (!ok) throw Error(message)
}

function inputs({source:s, preparation:p, decks, wire}, tag, seed) {
  check((tag == null || s.replay_tag === tag) && s.replay_tag === p.replay_tag &&
    /^[a-f0-9]{64}$/.test(s.source_sha256) && s.source_sha256 === p.source_sha256, '回放编号或来源摘要不符')
  const n = s.actions.length
  check(integer(n,1,1000) && s.source_action_count === n && s.dropped_actions === 0 &&
    s.unresolved_base_card_ids.length === 0 && s.coordinate_transform_applied === false &&
    p.events.length === n && p.preserved_event_count === n && p.source_action_count === n, '来源动作不完整')
  check(p.engine_build === 172612006 && p.native_random_seed === seed && p.execution_timing.offset_ticks === 20 &&
    wire.split(' ',4)[3] === String(seed), '回放版本、种子或时钟不符')
  const fixture = structuredClone(p.initialization_only)
  const {battle} = fixture
  check(fixture.rndSeed === seed && ['cmd','evt','srq','srs'].every(k => equal(fixture[k],[])), '开局夹带指令')
  const bySide = [0,1].map(side => s.decks.find(d => d.proposed_native_owner === side))
  check(s.decks.length === 2 && decks.length === 2 &&
    equal(bySide.map(d => d?.source_side).sort(), ['opponent','team']), '玩家映射不完整')

  // prepare() retains the logical cycle in preparation. Its wire and decks
  // carry the physical order produced by the linker's inverse native deal.
  const seats = bySide.map((d,side) => {
    const player = p.participants[d.source_side]
    const cycle = [...player.cycle.opening, ...player.cycle.queue]
    const deck = battle['deck'+side], ids = decks[side]
    const cards = new Map(d.cards.map(c => [c.base_data_id,c]))
    const entries = new Map(deck.sp.map(c => [c.d,c]))
    check(player.native_owner === side && d.cards.length === 8 && deck.sp.length === 8 &&
      cards.size === 8 && entries.size === 8 &&
      ids.length === 8 && new Set(ids).size === 8 && cycle.length === 8 &&
      new Set(cycle).size === 8 && !cycle.slice(0,4).some(held), '起手牌或卡组不完整')
    deck.sp = ids.map(id => {
      const entry = entries.get(id), card = cards.get(id)
      check(entry && card && integer(entry.l,0,15) && integer(card.source_level,1,16) &&
        entry.el === ['basic','evolution','hero'].indexOf(card.form) && integer(entry.el,0,2), '卡牌等级或形态不符')
      return entry
    })
    const avatar = battle['avatar'+side]
    const idHi = avatar['accountID.hi'], idLo = avatar['accountID.lo']
    check(idHi === 0x11223344 && idLo === 0x55660001+side && avatar.name === d.source_player.name, '开局身份不符')
    return {idHi,idLo,ids,cycle,cards,forms:deck.sp.map(c => c.el)}
  })
  let prev = -1
  const events = s.actions.map((a,i) => {
    const e = p.events[i], side = a.proposed_native_owner, tick = e.source_tick_20hz
    check(integer(side,0,1) && bySide[side].source_side === a.source_side &&
      side === e.proposed_native_owner && a.source_side === e.source_side && e.kind === a.kind &&
      integer(tick,20,LIMIT-1) && e.original_source_tick_20hz === a.source_tick_20hz &&
      tick === a.source_tick_20hz+20 && tick >= prev, '动作时序或归属不符 #'+i)
    prev = tick
    if (a.kind === 'activate_ability') {
      check(e.native_request.command_type === 189 && a.source_fields.data_ability === e.native_request.ability_source_marker, '技能标记不符')
      return {tick,side,index:-3}
    }
    const {x,y} = a.source_position, index = seats[side].ids.indexOf(a.base_data_id)
    check(a.kind === 'play_card' && e.native_request.command_type === 153 &&
      integer(x,0,18000) && integer(y,0,32000) && x === e.source_position.x && y === e.source_position.y &&
      index >= 0 && a.base_data_id === e.base_data_id, '出牌内容不符 #'+i)
    return {tick,side,index,x,y}
  })
  return {fixture,seats,events,wire,pageClock:p.page_end_tick}
}

// A removed crown bit is the N209 destruction receipt. An absent object,
// unknown HP, or a missing slot by itself never supplies a zero.
export function towerRows(frame, opening) {
  const removed = frame.removed_crowns ?? 0
  check(integer(removed,0,63), '防御塔回执异常')
  return Array.from({length:6}, (_,i) => {
    const id = 5000000+i, objects = frame.objects.filter(o => o[0] === id)
    const start = opening?.[i]
    if (!objects.length && start && (removed & (1<<i))) return {...start,hp:0}
    const [o] = objects
    check(objects.length === 1 && !(removed & (1<<i)) && o[3] === Math.floor(i/3) &&
      integer(o[6],0,0x7fffffff) && Number.isInteger(o[4]) &&
      (!start || (o[1] === start.def && o[4] === start.x)), '防御塔证据不足 #'+i)
    return {def:o[1],x:o[4],hp:o[6]}
  })
}

// A one-second label does not tell us which way exact ties were rounded.
// Keep both edges of the same half-second interval. Never round, move, or
// extend the engine's end tick to match a page.
export function matchesPageClock(tick, seconds, evidence) {
  return evidence?.origin === 'page' && evidence.precision_seconds === 1 &&
    evidence.seconds === seconds && integer(seconds,1,LIMIT/20) &&
    integer(tick,1,LIMIT) && Math.abs(tick-20*seconds) <= 10
}

// Princess HP on the page is an
// unordered pair. Retain the original order and the matching orientation.
export function compareEnd(source, final, opening) {
  check(final.finished && [-1,0,1].includes(final.winner), '没有有效终局')
  const towers = towerRows(final,opening)
  const sides = source.decks.map(d => {
    const side = d.proposed_native_owner, k = 3*side
    const posts = towers.slice(k+1,k+3).sort((a,b) => side ? a.x-b.x : b.x-a.x)
    check(posts[0].x !== posts[1].x, '防御塔位置不符')
    const actual = {king:towers[k].hp, princess0:posts[0].hp, princess1:posts[1].hp}
    actual.total = actual.king+actual.princess0+actual.princess1
    const hp = d.oracle_final_hp
    check(hp && Object.keys(actual).every(k => integer(hp[k],0,0x7fffffff)) &&
      hp.total === hp.king+hp.princess0+hp.princess1, '网页塔血不完整')
    const delta = (a,b) => Math.abs(actual.princess0-a)+Math.abs(actual.princess1-b)
    const swap = delta(hp.princess1,hp.princess0) < delta(hp.princess0,hp.princess1)
    const paired = swap ? {...hp,princess0:hp.princess1,princess1:hp.princess0} : hp
    const errors = Object.fromEntries(Object.keys(actual).map(k => [k,actual[k]-paired[k]]))
    const raw = final.native_players[side].leaked, leak = d.oracle_elixir_leaked
    check(integer(raw,0,0xffffffff) && Number.isFinite(leak) && leak >= 0, '漏费证据不完整')
    const display = Math.floor(raw/100)/100
    return {source_side:d.source_side, native_side:side, expected_hp:hp, actual_hp:actual,
      hp_error:errors, princess_page_pairing:swap?'swapped':'direct', native_princess_x:posts.map(t => t.x),
      hp_matches:Object.values(errors).every(v => !v), expected_leaked:leak, native_leaked_raw:raw,
      native_leaked_display:display, leaked_matches:Math.abs(leak-display) <= 1e-9}
  })
  const team = source.decks.find(d => d.source_side === 'team').proposed_native_owner
  const outcome = final.winner === -1 ? 'draw' : final.winner === team ? 'win' : 'loss'
  const result = source.source_result === outcome
  const evidence = source.duration_evidence, seconds = source.source_duration_seconds
  const duration = matchesPageClock(final.tick, seconds, evidence)
  return {native_outcome:outcome, expected_outcome:source.source_result, outcome_matches:result, sides,
    total_tower_hp_error:sides.reduce((n,{hp_error:e}) => n+Math.abs(e.king)+Math.abs(e.princess0)+Math.abs(e.princess1),0),
    expected_duration_seconds:seconds, native_terminal_tick:final.tick, duration_evidence:evidence,
    duration_matches_at_page_precision:duration,
    observed_end_matches:result && duration && sides.every(r => r.hp_matches && r.leaked_matches),
    original_hidden_seed_proven:false, historical_balance_version_proven:false}
}

function selection(player, seat, index, tick) {
  const slot = player.hand.indexOf(index)
  check(slot >= 0, '出牌时手牌不符 @'+tick)
  const [s,id,cost,pd,formCard] = player.hand_info[slot]
  const form = seat.forms[index]
  check(s === slot && id === seat.ids[index] && integer(pd,0,0xffffffff) &&
    integer(cost,0,10) && (pd>>>28) === cost && ((pd>>>22)&31) === index+1 &&
    player.forms[index] === form && ((pd>>>19)&3) === form &&
    integer(formCard,1,0x7fffffff), '选牌参数不符 @'+tick)
  // Mirror quotes its previous target. A dual-price card has an option nibble.
  // The selector always uses the owned card ID, including triggered variants.
  if (id !== 28000006) {
    const active = pd&3
    check(((pd>>>10)&511) === seat.cards.get(id).source_level-1 &&
      (active === 2 ? form === 2 && Math.floor(formCard/1e6) === 203 :
       active === 1 ? form === 1 && Math.floor(formCard/1e6) === 13 :
       active === 0 && form !== 2 && (id === formCard || (pd&0x30))), '选牌形态不符 @'+tick)
  }
  return {os:id,pd:pd|0} // unsigned hand_info -> signed command_parameter()
}

class Ambiguous extends Error {
  constructor(index, ready) {
    super('技能对象不唯一 #'+index)
    this.index = index
    this.ready = ready
  }
}

function press(event, seat, player, i, choice) {
  const {tick:t,side,index,x,y} = event
  const c = {t,t2:t,idHi:seat.idHi,idLo:seat.idLo}
  if (index >= 0) {
    const sel = selection(player,seat,index,t)
    return {move:[side,index,x,y],cmd:{ct:153,c:{...c,px:x,py:y,sid:-1,sel}}}
  }
  // data_ability is an icon marker. The actor and button come only from this
  // side's ready controllers at the common pre-update boundary.
  const ready = player.abilities.filter(b => b[1] === 2).flatMap(b => b[6].map(id => [b[0],id]))
  if (!choice && ready.length > 1) throw new Ambiguous(i,ready)
  const chosen = choice ? ready.find(r => equal(r,choice)) : ready[0]
  check(chosen && integer(chosen[0],1,0x7fffffff) && integer(chosen[1],1,0x7fffffff), '技能未就绪 @'+t)
  const [slot,cgid] = chosen
  return {move:[side,-3,cgid,slot],cmd:{ct:189,c:{...c,cgid}}}
}

function step(board,n,moves=[]) {
  const before = board.tick
  const codes = board.step(n,moves)
  check(equal(codes,moves.map(() => 0)), '指令回执失败 @'+before+' ['+codes+']')
  check(board.tick > before && board.tick <= before+n &&
    (board.tick === before+n || board.end >= 0), '时钟未正确推进')
}

// The page's whole-second label is an extra observation boundary in
// run_html_replay.py. Never use it as a deadline, a command time, or a result.
function idleSteps(t, next, pageClock) {
  const target = Math.min(t+20,next)
  return (t < pageClock && pageClock < target ? pageClock : target)-t
}

function run(engine, plan, choices) {
  const {wire,fixture,events,seats} = plan
  const board = engine.open(wire)
  const commands = [], checkpoints = new Map()
  try {
    const start = board.frame()
    check(board.tick === 0 && board.end === -1 && start.tick === 0 && !start.finished, '开局状态异常')
    const opening = towerRows(start)
    for (const [side,seat] of seats.entries()) {
      const p = start.native_players[side]
      check(p.hand.length === 4 && p.queue.length === 4 && equal(p.forms,seat.forms) &&
        equal([...p.hand,...p.queue].map(i => seat.ids[i]),seat.cycle), '发牌次序或形态不符')
      for (const index of p.hand) selection(p,seat,index,0)
    }
    checkpoints.set(0,JSON.stringify(start))
    for (let i=0; i<events.length;) {
      const t = events[i].tick
      while (board.end < 0 && board.tick < t) {
        step(board,idleSteps(board.tick,t,plan.pageClock))
        if (board.tick < t) checkpoints.set(board.tick,JSON.stringify(board.frame()))
      }
      check(board.tick === t && board.end === -1, '终局前未能执行全部动作')
      const state = board.frame(), batch = []
      check(state.tick === t && !state.finished, '动作时钟不符')
      checkpoints.set(t,JSON.stringify(state))
      while (events[i]?.tick === t) {
        check(batch.length < 8, '同刻超过八条指令')
        const e = events[i], side = e.side
        const {move,cmd} = press(e,seats[side],state.native_players[side],i,choices[i])
        batch.push(move)
        commands.push([t,...move])
        fixture.cmd.push(cmd)
        i++
      }
      step(board,1,batch)
      const after = board.frame()
      check(after.tick === t+1 && equal(after.dispatch,batch.map(() => 0)), '指令状态回执不符 @'+t)
      checkpoints.set(t+1,JSON.stringify(after))
    }
    while (board.end < 0 && board.tick < LIMIT) {
      step(board,idleSteps(board.tick,LIMIT,plan.pageClock))
      if (board.end < 0) checkpoints.set(board.tick,JSON.stringify(board.frame()))
    }
    const final = board.frame()
    check(final.finished && final.tick === board.tick && board.end === (final.winner === -1 ? 2 : final.winner) &&
      fixture.cmd.length === events.length, '未到达完整终局')
    checkpoints.set(final.tick,JSON.stringify(final))
    return {opening,final,checkpoints,commands}
  } finally { board.close() }
}

// Re-read the actual JSON output. Decode the physical index from pd, and
// recover the button from the ready actor. This is an N209 round trip only.
function verify(engine, plan, result, onFrame) {
  const {battle,cmd} = JSON.parse(JSON.stringify(plan.fixture))
  const board = engine.open(plan.wire)
  const {checkpoints,final,commands} = result
  let cursor = 0, checked = 0
  try {
    for (;;) {
      const t = board.tick, frame = board.frame(), moves = []
      check(t === frame.tick && t <= final.tick, '复验时钟不符')
      if (checkpoints.has(t)) {
        check(checkpoints.get(t) === JSON.stringify(frame), '复验状态不符 @'+t)
        checked++
      }
      while (cmd[cursor]?.c.t === t) {
        const {ct,c} = cmd[cursor]
        const side = [0,1].find(s => battle['avatar'+s]['accountID.hi'] === c.idHi &&
          battle['avatar'+s]['accountID.lo'] === c.idLo)
        check(side !== undefined && c.t2 === t, '复验身份或时序不符')
        const p = frame.native_players[side]
        let move
        if (ct === 153) {
          const i = ((c.sel.pd>>>22)&31)-1
          check(c.sid === -1 && battle['deck'+side].sp[i].d === c.sel.os &&
            selection(p,plan.seats[side],i,t).pd === c.sel.pd, '复验选牌不符')
          move = [side,i,c.px,c.py]
        } else {
          const button = p.abilities.find(b => b[1] === 2 && b[6].includes(c.cgid) && b[0] === commands[cursor][4])
          check(ct === 189 && button, '复验技能不符')
          move = [side,-3,c.cgid,button[0]]
        }
        check(equal(commands[cursor],[t,...move]), '复验指令不符')
        moves.push(move)
        cursor++
      }
      const done = board.end >= 0
      onFrame?.(frame)
      if (done) break
      const n = moves.length || onFrame ? 1 : idleSteps(t,cmd[cursor]?.c.t ?? LIMIT,plan.pageClock)
      check(n > 0 && t < LIMIT, '复验指令错过时钟')
      step(board,n,moves)
    }
    check(checked === checkpoints.size && cursor === cmd.length && board.tick === final.tick, '复验未完整执行')
    return checked
  } finally { board.close() }
}

export async function simulate({linker, engine, html, tag, onProgress, onFrame}) {
  const trials = [], pending = SEEDS.map(seed => ({seed,choices:{}}))
  let extra = 12, sha
  while (pending.length) {
    let {seed,choices,link} = pending.shift()
    if (!link) {
      try { link = await linker.prepare(html,seed) }
      catch (e) {
        // A set-aside card can make the desired queue impossible for this seed.
        if (e instanceof TypeError || e instanceof RangeError || /^Linker |^Could not load/.test(e.message)) throw e
        const row = {seed,status:'rejected',error:e.message}
        trials.push(row)
        onProgress?.({...row,attempt:trials.length})
        continue
      }
    }
    const plan = inputs(link,tag,seed), {source} = link
    sha ??= source.source_sha256
    check(source.source_sha256 === sha, '重试时来源摘要改变')
    let result, comparison
    const row = {seed,status:'simulated',ability_choices:choices}
    try {
      result = run(engine,plan,choices)
      comparison = compareEnd(source,result.final,result.opening)
      row.source_comparison = comparison
    } catch (e) {
      if (e instanceof Ambiguous) {
        const branches = e.ready.slice(0,extra)
        extra -= branches.length
        pending.unshift(...branches.map(pair =>
          ({seed,link,choices:{...choices,[e.index]:pair}})))
        Object.assign(row,{status:'ability-actor-ambiguous',action_index:e.index,
          native_candidates:e.ready,further_trials:branches.length})
      } else row.status = 'rejected'
      row.error = e.message
    }
    trials.push(row)
    const matched = comparison?.observed_end_matches === true
    // Complete the JSON round trip before exposing any frame. The optional
    // dense pass then streams just the selected run without holding it in RAM.
    const checked = matched ? verify(engine,plan,result) : 0
    onProgress?.({attempt:trials.length,seed,status:row.status,error:row.error,
      hp_error:comparison?.total_tower_hp_error,matched})
    if (!matched) continue
    if (onFrame) verify(engine,plan,result,onFrame)
    const summary = {build:172612006,replay_tag:source.replay_tag,source_sha256:sha,
      source_actions:source.actions.length,native_commands:plan.fixture.cmd.length,final_tick:result.final.tick,
      native_finished:true,winner:result.final.winner,native_roundtrip_identical:false,
      historical_exact_reconstruction:false,source_comparison:comparison,
      n209_roundtrip_identical:true,compared_checkpoints:checked,seed,attempts:trials.length,
      gap_codes:result.final.gap_codes}
    return {fixture:plan.fixture,summary,source,seed,trials,commands:result.commands,
      decks:link.decks,wire:link.wire,gaps:link.gaps,frames:result.final.tick+1}
  }
  throw Object.assign(Error('未通过网页终局核对，未生成回放。'),{trials})
}
