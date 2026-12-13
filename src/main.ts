import './style.css'
import {
  fresh,
  restore,
  key,
  roots,
  gloss,
  sites,
  evidence,
  villages,
  known,
  solve,
  surveyed,
  pairs,
  modern,
  tasks,
  delta,
  type Place,
  type Root,
} from './game.ts'
import { icon, logo, script, sketch, text } from './art'
import { world } from './world'
import { sound, rustle } from './sound'

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
const hud = $('#hud'),
  markers = $('#markers'),
  overlay = $('#overlay')
let saved = true
let s = fresh()
try {
  s = restore(localStorage.getItem(key))
} catch {
  saved = false
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(s))
  } catch {
    if (saved) toast('浏览器未允许存档，本次进度只保留到关闭窗口。')
    saved = false
  }
}
type Panel = 'help' | 'notes' | 'one' | 'two' | 'three' | 'ending' | 'post' | 'restart' | Place
let panel: Panel | null = null,
  previous: Panel | null = null,
  old = false,
  sailing = false,
  slot = 0,
  error = '',
  hint = 0
let timer = 0
function toast(t: string) {
  const el = $('#toast')
  el.textContent = t
  el.classList.add('show')
  clearTimeout(timer)
  timer = window.setTimeout(() => el.classList.remove('show'), 3100)
}
const button = (a: string, content: string, cls = '', label = '') =>
  `<button type="button" data-a="${a}" class="${cls}" ${label ? `aria-label="${label}" title="${label}"` : ''}>${content}</button>`
const round = (a: string, i: string, label: string) => button(a, icon(i), 'round', label)
const action = (a: string, label: string) => button(a, label + icon('arrow'), 'primary')
const number = (i: number) => String(i).padStart(2, '0')
const chapter = ['第一幕', '第二幕', '第三幕', '终章']
function startWorld() {
  try {
    return world($<HTMLCanvasElement>('canvas'), visit, draw)
  } catch (err) {
    overlay.innerHTML =
      '<section class="paper"><h2>海图未能展开</h2><p>请在启用图形加速、支持 WebGL 2 的桌面浏览器中重新打开游戏。</p></section>'
    throw err
  }
}
const worldView = startWorld()
const guide = () => s.act === 2 && !s.aligned && !panel
let pins: { el: HTMLElement; p: Place }[] = []
function draw() {
  const needle = $('#needle')
  if (needle) needle.style.transform = `rotate(${-worldView.angle}rad)`
  if (panel || sailing) return
  for (const { el, p } of pins) {
    const { x, y } = worldView.project(p)
    el.style.left = Math.round(x) + 'px'
    el.style.top = Math.round(Math.max(79, y - 5)) + 'px'
  }
  if (guide()) {
    const ok = worldView.near,
      d = delta(worldView.angle),
      b = $('[data-a=align]')
    if (!b) return
    b.classList.toggle('ready', ok)
    b.textContent = ok ? '景物吻合 · 拓印位置' : d < 0 ? '向右转动 →' : '← 向左转动'
    $('#match').style.width = 100 * Math.max(0, 1 - Math.abs(d) / 1.55) + '%'
  }
}
function pin(p: Place, html: string, label: string, kind = '') {
  const seen = s.seen.includes(p)
  markers.insertAdjacentHTML(
    'beforeend',
    button('visit:' + p, html + '<em></em>', `pin ${kind} ${seen ? 'seen' : ''}`, label),
  )
  pins.push({ el: markers.lastElementChild as HTMLElement, p })
}
function compass() {
  return `<button data-a="reset" class="compass" title="回到初始视角" aria-label="回到初始视角">
 <svg id="needle" viewBox="-52 -52 104 104"><circle r="36" fill="none" stroke="currentColor" opacity=".56"/>
 ${Array.from({ length: 32 }, (_, i) => `<path transform="rotate(${i * 11.25})" d="M0 31V${i % 4 ? 28 : 22}" stroke="currentColor" opacity=".76"/>`).join('')}
 <text x="0" y="-40" text-anchor="middle" fill="currentColor" font-size="13">N</text>
 <path d="M0 -28L6 5L0 1L-6 5Z" fill="#e8af5d"/><path d="M0 26L6 5L0 1L-6 5Z" fill="currentColor"/>
 <circle r="3" fill="#204249" stroke="currentColor"/></svg></button>`
}
function renderHUD() {
  pins = []
  markers.innerHTML = ''
  document.body.classList.toggle('blocked', !!panel)
  if (sailing) {
    hud.innerHTML = '<div class="sailing">末 班 渡 船　·　启 航</div>'
    return
  }
  const n = evidence.filter((p) => s.seen.includes(p)).length
  const objective = [
    n < 3 ? '调查三处地名铭牌' : '为遗址中的旧照片题名',
    '打开灯光下的测绘档案',
    !s.aligned ? '转动群岛，让双石正对画中村庄' : !s.port ? '选定旧画中的村庄' : '在渡船站修复航线',
    '切换年代，重读群岛的名字',
  ][s.act]
  if (!panel) {
    if (s.act === 3) {
      for (const p of Object.keys(sites) as Place[])
        if (sites[p].word) pin(p, old ? sites[p].word : modern(sites[p].word), sites[p].name, 'names')
    } else if (s.act === 0) {
      for (const p of evidence) pin(p, script(sites[p].word), `调查${sites[p].name}`)
      if (n === 3) pin('ruin', icon('photo') + '旧照片', '查看旧照片', 'accent')
    } else if (s.act === 1) pin('ruin', icon('case') + '测绘档案', '打开档案箱', 'accent')
    else if (s.aligned) {
      for (const p of villages)
        pin(
          p,
          icon(s.port === p ? 'check' : 'pin') + sites[p].name,
          sites[p].name,
          s.port === p ? 'accent' : '',
        )
      if (s.port) pin('pier', icon('ship') + '渡船站', '渡船站', 'accent')
    }
  }
  hud.innerHTML = `
 <header><div class="brand">${logo}<div><h1>潮汐之后</h1><span>AFTER THE TIDE</span></div></div>
 <nav>${round('sound', s.muted ? 'mute' : 'sound', s.muted ? '开启声音' : '关闭声音')}${round('help', 'help', '调查指南')}
 ${button('notes', icon('book') + '田野笔记' + `<b>${known(s).length}/5</b>`, 'notebook')}</nav></header>
 ${compass()}
 <div class="tools">${round('in', 'plus', '放大')}${round('out', 'minus', '缩小')}${round('reset', 'focus', '恢复视角')}</div>
 ${
   guide()
     ? `<aside class="print"><small>旧村风景　/　航线图背面</small>${sketch('old')}<p>双石在屋后，灯塔在右。<br>今天的树林未必还在原处。</p>
 <div class="meter"><i id="match"></i></div><div class="row">${round('turnL', 'left', '向左转动')}${button('align', '转动群岛')}${round('turnR', 'right', '向右转动')}</div></aside>`
     : ''
 }
 <footer>
 ${
   s.act === 3
     ? `<div class="row endingButtons">${button('era', old ? '旧图　·　切至今名' : '今图　·　切至旧名')}${button('ending', '航行手记')}</div>`
     : `<div class="chapter"><i></i>${chapter[s.act]}　·　${['地名的秘密', '声音的漂流', '消失的村庄'][s.act]}<i></i></div>`
 }
 ${button('goal', objective + (s.act === 0 && n < 3 ? `<span class="progress">${[0, 1, 2].map((i) => `<i class="${i < n ? 'full' : ''}"></i>`).join('')}</span>` : ''), 'goal')}
 <div class="controls">${s.act === 0 && n === 0 ? '拖动旋转　·　滚轮缩放　·　点击铭牌' : '纳拉群岛　 /　 NARA ISLES'}</div></footer>`
  draw()
}
function guess(r: Root) {
  return s.guesses[r] || '待推测'
}
function lex(r: Root) {
  const fixed = s.act >= 2 || (s.act === 1 && r !== 'TU')
  return `<div class="lex">${text(r)}${
    fixed
      ? `<strong>${gloss[r]}</strong><span class="seal">已证</span>`
      : `<select aria-label="${r} 的含义" data-root="${r}"><option value="">待推测</option>${Object.values(
          gloss,
        )
          .map((g) => `<option ${s.guesses[r] === g ? 'selected' : ''}>${g}</option>`)
          .join('')}</select>`
  }</div>`
}
function entry(p: Place) {
  const site = sites[p],
    word = site.word
  return `<div class="entry">${sketch(p)}<div><b>${site.name}</b><div>${word}</div><small>${word
    .split('·')
    .map((r) => guess(r as Root))
    .join(' · ')}</small></div></div>`
}
function notes() {
  const rs = known(s)
  return `<p>纳拉语地名常由两段组成。选一个暂定释义，所有记录会跟着更新。</p>
 <div class="lexicon">${rs.map(lex).join('')}</div>
 ${rs.length ? '' : '<div class="empty">还没有拓片。点击群岛上方的文字，收集第一条线索。</div>'}
 ${rs.length ? '<h3>地貌记录</h3>' : ''}
 ${evidence
   .filter((p) => s.seen.includes(p))
   .map(entry)
   .join('')}
 ${s.act ? entry('ruin') : ''}
 ${s.traced ? `<h3>聚落图例</h3>${sketch('village')}<p>TU　·　${guess('TU')}</p>` : ''}
 ${s.act > 1 ? '<h3>校订记录</h3><p>KA·TA → KA·DA　　TA → TA<br>KA·TU → KA·DU　　TU → TU</p><p>夹在两个元音之间的 T 变成了 D。词首的 T 保持原样。</p>' : ''}
 ${s.act === 3 ? entry('west') + entry('east') : ''}
 ${action('close', previous ? '返回调查' : '回到群岛')}`
}
const hints = [
  [
    '找出两个海湾共有的那一段，再比较岩柱和灯塔的名字。',
    '地貌写在前面，建筑写在后面。松林湾的前半段和灯塔的后半段能拼在一起。',
    '松林是 MI，塔是 TA。',
  ],
  [
    '对比单独的 TA 和 KA·TA。发生变化的是哪一个字母？',
    '读过分隔点，把两个部分连起来看。T 的左右是否都有元音？',
    '两个元音之间的 T 变成 D，开头的 T 保持原样。试试 T、D、T。',
  ],
  [
    '看旧画中屋后的树和双石的位置，别被今天的松林误导。',
    '双石正下方是西村。旧名取松林的词根，加上村庄。',
    '西村原名 MI·TU。现代拼法里，I 和 U 中间的 T 变成 D。',
  ],
]
function feedback() {
  const level = Math.min(3, Math.max(hint, s.slips[s.act] - 1))
  return `<div class="feedback" role="status">${error ? `<p class="error">${error}</p>` : ''}
 ${level ? `<p>提示 ${level}　${hints[s.act][level - 1]}</p>` : ''}</div>
 <div class="row verify">${button('hint', level === 3 ? '已展开提示' : '查看提示', 'link')}${action('solve', ['确认题名', '校验记录', '恢复航线'][s.act])}</div>`
}
function field(i: number) {
  const v = s.drafts[s.act][i]
  return button(
    'slot:' + i,
    v ? text(v) : '<span>?</span>',
    `field ${i === slot ? 'active' : ''}`,
    `空格 ${i + 1}`,
  )
}
function choices(values: readonly string[]) {
  return `<div class="choices">${values.map((v) => button('pick:' + v, text(v), 'tile', v)).join('')}</div>`
}
function one() {
  return `<div class="photo">${sketch('ruin')}<small>旧照 04　/　失去题名的塔</small></div>
 <p>照片里，一座塔从松林中露出来。用收集到的刻字，拼回它的旧名。</p>
 <div class="slots">${field(0)}·${field(1)}</div>${choices(roots.slice(0, 4))}${feedback()}`
}
function sheets() {
  return `<div class="sheet"><div class="spread"><span>旧图</span><span>今图</span></div>
 ${pairs.map((w) => `<div class="pair">${text(w)}${text(modern(w))}</div>`).join('')}
 </div><input aria-label="重叠两张测绘纸" type="range" id="tracing" min="0" max="100" value="0">
 <small>向右拖动，把今图覆在旧图上。</small>`
}
function two() {
  if (!s.traced)
    return '<p>同一个地点，测绘员却留下了两种写法。重叠记录，找出发生变化的刻痕。</p>' + sheets()
  return `<details><summary>复查古今对照纸</summary>${sheets()}</details>
 <div class="entry">${sketch('village')}<div>${text('TU')}<small>旧图 · 聚落标记</small></div></div>
 <p>用 T 或 D 补齐三处缺字。分隔点不发音，A、I、O、U 都是元音。</p>
 <div class="repairs"><div>TU　→　${field(0)} U</div><div>KA·TU　→　KA·${field(1)} U</div><div>MI·${field(2)} A　→　MI·DA</div></div>
 ${choices(['T', 'D'])}${feedback()}`
}
function three() {
  return `<details><summary>重看旧画</summary>${sketch('old')}</details>
 <p>按旧时地貌补齐铭牌，再用今天的拼法登记航线。你可以点选任意格子修改。</p>
 <div class="dest">目的地　${villages.map((p) => button('port:' + p, sites[p].name, s.port === p ? 'selected' : '')).join('')}</div>
 <div class="slots"><small>旧铭牌</small>${field(0)}·${text('TU')}</div>
 <div class="slots"><small>今航线</small>${field(1)}·${field(2)}</div>
 ${choices([...roots, 'DA', 'DU'])}${feedback()}`
}
const views: Record<string, () => string> = {
  notes,
  one,
  two,
  three,
  help: () => `<p>海水淹没了旧村，幸存的人带走了家乡的名字。几百年后，你在纳拉群岛接到一项委托，找回末班渡船的目的地。</p>
 <h3>调查指南</h3><p>拖动海面旋转群岛，滚轮缩放。点击文字或岛屿调查，点击罗盘恢复视角。按 Esc 返回。</p>
 <p>每个刻痕对应一个字母。点开田野笔记，比较地名，记录自己的猜测。点击画面下方的任务可直达下一条线索。</p>
 <small>${saved ? '进度自动保存在当前浏览器。' : '浏览器存储不可用，进度仅在当前页面保留。'}</small>
 ${action('close', '继续调查')}${button('restart', '重新开始', 'link')}`,
  ending:
    () => `<div class="verse">树林早已消失。<br>但人们每次说出村庄的名字，<br>仍然在说起那片树林。</div>${sketch('old')}
 ${action('close', '查看古今海图')}${button('post', '语言学后记', 'link')}`,
  post: () => `<h3>一个名字里有两幅风景</h3>
 <p>地名能保存已经消失的地貌。纳拉语把表示地貌的词根放在前面，后面接地点的类别。MI 和 TU 合起来，是「树林里的村庄」。</p>
 <p>几代人之后，两个元音间的 /t/ 变成了 /d/，于是 MI·TU 成了 MI·DU。这条虚构的音变模拟了元音间浊化。比较同一环境里的多组词，我们就能预测未见过的新形式。</p>
 <p>本作延续李姜梓在 ToneGrove 中拆解苏格兰地名的方法，以及在 etb-web 2.0 中把音系规则变成可验证推导的尝试。岛屿、文字与历史均为虚构。</p>
 ${action('close', '回到群岛')}${button('restart', '重新开始', 'link')}`,
  restart: () =>
    `<p>将清除这次调查的记录、猜想和航线进度。</p>${action('clear', '确认重新开始')}${button('close', '取消', 'link')}`,
}
const titles: Record<string, string> = {
  notes: '田野笔记',
  help: '调查员手册',
  one: tasks[0],
  two: tasks[1],
  three: tasks[2],
  ending: '潮汐之后',
  post: '语言学后记',
  restart: '重新开始？',
}
function renderPanel(keep = false) {
  const y = keep ? document.querySelector('.paper')?.scrollTop || 0 : 0
  if (!panel) {
    overlay.innerHTML = ''
    return
  }
  const p = panel
  let body = '',
    heading = titles[p],
    kicker = 'NARA　 /　 FIELD NOTES'
  if (views[p]) {
    body = views[p]()
    if (['one', 'two', 'three'].includes(p)) kicker = chapter[s.act] + '　 /　 ' + number(s.act + 1)
    if (p === 'ending') kicker = 'MI · TU　 →　 MI · DU'
  } else {
    const place = p as Place,
      site = sites[place]
    heading = site.name
    kicker = '海图记录　 /　 ' + number(Object.keys(sites).indexOf(p) + 1)
    body = sketch(place) + '<p>' + site.note + '</p>'
    if (!s.act && s.seen.length === 1 && evidence.includes(place)) {
      body +=
        '<div class="letter">渡船站来信　/　请帮我们找回末班渡船的目的地。你手里的旧图上，还能辨认出三个地名。</div>'
    }
    if (s.act === 3 && old && place === 'west')
      body = sketch('old') + '<p>松林长在村庄背后。双石与灯塔仍在原处。</p>'
    if (s.act === 3 && old && place === 'east')
      body = sketch('village') + '<p>旧时的石村，村后还没有松树。</p>'
    if (evidence.includes(place)) {
      body += `<div class="inscription">${text(site.word)}</div><h3>词根猜想</h3>
   <div class="lexicon">${site.word
     .split('·')
     .map((r) => lex(r as Root))
     .join('')}</div>
   <small>可随时在田野笔记中修改猜想。</small>`
      if (!s.act) body += action('next', surveyed(s) ? '查看旧照片' : '调查下一处')
    }
    if (s.act === 2 && villages.includes(place))
      body += action('choose:' + place, '选定' + site.name + '，前往渡船站')
    if (s.act === 3 && site.word)
      body += `<div class="inscription">${text(site.word)}　→　${text(modern(site.word))}</div>`
  }
  overlay.innerHTML = `<div class="scrim" data-a="close"></div><section role="dialog" aria-label="${heading}" class="paper ${keep ? 'still' : ''} ${p === 'ending' ? 'poem' : ''}">
 <div class="spread"><small class="kicker">${kicker}</small><div class="row">${['help', 'notes', 'restart', 'ending', 'post'].includes(p) ? '' : round('notes', 'book', '查阅田野笔记')}${round('close', 'close', '返回')}</div></div>
 <h2>${heading}</h2>${body}</section>`
  $('.paper').scrollTop = y
}
function open(p: Panel | null) {
  if (p === 'notes' && panel !== p) previous = panel
  if (p !== 'notes') previous = null
  panel = p
  error = ''
  hint = 0
  slot = 0
  if (!panel) worldView.reset(s.act === 2 && s.aligned ? worldView.bearing : undefined)
  else if (Object.hasOwn(sites, p!)) worldView.inspect(p as Place)
  else if (p === 'one' || p === 'two') worldView.inspect('ruin')
  else if (p === 'three') worldView.inspect('pier')
  renderHUD()
  renderPanel()
}
function visit(p: Place) {
  if (sailing) return
  if (p === 'ruin' && s.act < 2) {
    if (!surveyed(s)) return toast('照片的题名被水洗去了。先调查三处地名铭牌。')
    return open(s.act ? 'two' : 'one')
  }
  if (p === 'pier' && s.act < 3) {
    if (s.act === 2 && s.port) return open('three')
    return toast(
      [
        '委托书　·　请找回末班渡船的目的地。从海图上的铭牌开始。',
        '先打开旧塔旁的测绘档案。',
        '先把旧画和海图对齐，再选定村庄。',
      ][s.act],
    )
  }
  if (s.act === 2 && !s.aligned) return toast('对照旧画转动群岛，直到双石正对一座村庄。')
  if (s.act < 2 && villages.includes(p))
    return toast('村庄的名字已从海图上褪去。先调查旧塔附近的记录。')
  if (!s.seen.includes(p)) {
    s.seen.push(p)
    save()
  }
  open(p)
}
function goal() {
  if (s.act === 0) return visit(evidence.find((p) => !s.seen.includes(p)) || 'ruin')
  if (s.act === 1) return visit('ruin')
  if (s.act === 3) return open('ending')
  if (!s.aligned) return turnToward()
  if (s.port) return open('three')
  toast('点击西村或东村，查看今天的地貌。')
}
function submit() {
  const before = s.act
  const amended = known(s).filter((r) => s.guesses[r] && s.guesses[r] !== gloss[r])
  error = solve(s)
  save()
  if (error) {
    renderPanel(true)
    return
  }
  if (before === 2) {
    sailing = true
    open(null)
    worldView.stage(3, false, true)
    window.setTimeout(() => {
      sailing = false
      open('ending')
    }, 5650)
  } else {
    worldView.stage(s.act)
    open(null)
    const message =
      before === 0 ? '题名已复原　·　灯光照亮了旧塔下的档案箱' : '测绘记录已校订　·　渡船站送来一幅旧画'
    toast(message + (amended.length ? '　/　笔记已修订 ' + amended.join('、') : ''))
  }
}
function turnToward() {
  if (worldView.near) {
    s.aligned = true
    worldView.align()
    save()
    renderHUD()
    toast('轮廓吻合。选出旧画中双石正下方的村庄。')
  } else worldView.turn(delta(worldView.angle) < 0 ? 1 : -1)
}
document.addEventListener('click', (e) => {
  const el = (e.target as Element).closest<HTMLElement>('[data-a]')
  if (!el || sailing) return
  const [a, v] = el.dataset.a!.split(':')
  if (!s.muted && a !== 'sound') {
    sound(true)
    rustle(['pick', 'solve', 'slot', 'port', 'turnR', 'turnL'].includes(a))
  }
  switch (a) {
    case 'visit':
      return visit(v as Place)
    case 'close':
      return open(previous)
    case 'goal':
    case 'next':
      return goal()
    case 'notes':
    case 'help':
    case 'restart':
    case 'ending':
    case 'post':
      return open(a)
    case 'reset':
      return worldView.reset(s.act === 2 && s.aligned ? worldView.bearing : undefined)
    case 'in':
    case 'out':
      return worldView.scale(a === 'in' ? 1.18 : 1 / 1.18)
    case 'sound':
      s.muted = !s.muted
      sound(!s.muted)
      save()
      renderHUD()
      return
    case 'pick': {
      const draft = s.drafts[s.act]
      draft[slot] = v
      const next = draft.indexOf('')
      slot = next < 0 ? (slot + 1) % draft.length : next
      error = ''
      break
    }
    case 'slot':
      slot = +v
      break
    case 'solve':
      return submit()
    case 'hint':
      hint = Math.min(3, Math.max(hint, s.slips[s.act] - 1) + 1)
      break
    case 'align':
      return turnToward()
    case 'turnR':
    case 'turnL':
      return worldView.turn(a === 'turnR' ? 1 : -1)
    case 'choose':
    case 'port':
      s.port = v as 'west' | 'east'
      error = ''
      save()
      if (a === 'choose') return open('three')
      break
    case 'era':
      old = !old
      worldView.stage(3, old)
      return renderHUD()
    case 'clear':
      s = { ...fresh(), muted: s.muted }
      old = false
      save()
      worldView.stage(0)
      return open(null)
    default:
      return
  }
  save()
  renderPanel(true)
})
overlay.oninput = (e) => {
  const el = e.target as HTMLInputElement
  if (el.id === 'tracing') {
    const n = +el.value
    $('.sheet').style.setProperty('--shift', -n + '%')
    if (n === 100 && !s.traced) {
      s.traced = true
      save()
      window.setTimeout(() => {
        if (panel === 'two' && s.traced) renderPanel()
      }, 1000)
    }
  }
  if (el.dataset.root) {
    const r = el.dataset.root as Root
    if (el.value) s.guesses[r] = el.value
    else delete s.guesses[r]
    save()
    renderPanel(true)
  }
}
window.addEventListener('keydown', (e) => {
  if (sailing) return
  if (e.key === 'Escape' && panel) open(previous)
  if (panel) return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') worldView.turn(e.key === 'ArrowLeft' ? -1 : 1)
})
worldView.stage(s.act)
if (s.act === 2 && s.aligned) worldView.align()
renderHUD()
