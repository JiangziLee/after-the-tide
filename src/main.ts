import './style.css'
import {
  fresh,
  restore,
  key,
  roots,
  gloss,
  sites,
  places,
  villages,
  story,
  diary,
  readings,
  levels,
  gateChoices,
  stamps,
  FINAL,
  known,
  confirmed,
  chapter,
  solution,
  solve,
  missing,
  done,
  clues,
  modern,
  ipa,
  delta,
  type Place,
  type Root,
} from './game.ts'
import { readAloud, stopReading } from './speech'
import { icon, logo, script, sketch, text, slides, tideChart } from './art'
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
type Panel = 'help' | 'notes' | 'desk' | 'discovery' | 'index' | 'ending' | 'post' | 'restart' | Place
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
const guide = () => s.step === FINAL && !s.aligned && !panel
let pins: { el: HTMLElement; p: Place; width?: number }[] = []
window.addEventListener('resize', () => {
  for (const pin of pins) pin.width = undefined
})
function draw() {
  const needle = $('#needle')
  if (needle) needle.style.transform = `rotate(${-worldView.angle}rad)`
  if (panel || sailing) return
  const compact = innerWidth < 700
  const placed: { x: number; y: number; width: number }[] = []
  for (const pin of pins) {
    const { el, p } = pin
    const { x, y } = worldView.project(p)
    const hidden = x < 0 || x > innerWidth || y < 15 || y > innerHeight + 15
    if (el.hidden !== hidden) el.hidden = hidden
    if (hidden) continue
    const width = compact ? (pin.width ??= el.offsetWidth) : 130
    const left = Math.round(Math.max(width / 2 + 7, Math.min(innerWidth - width / 2 - 7, x)))
    let top = Math.round(Math.max(innerHeight < 500 ? 57 : 83, y - 5))
    if (compact) {
      // A ship stamp can be narrower than its label, especially on the northern coast.
      for (let n = 0; n < placed.length; n++) {
        if (
          !placed.some(
            (q) => Math.abs(q.x - left) < (width + q.width) / 2 + 4 && Math.abs(q.y - top) < 41,
          )
        )
          break
        top += 43
      }
      placed.push({ x: left, y: top, width })
    }
    if (compact) el.classList.toggle('below', top > y + 30)
    el.style.left = left + 'px'
    el.style.top = top + 'px'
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
  const seen = s.visited[s.step]?.includes(p)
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
let tab = 0
const current = () => story[s.step]
const record = (p: Place) => clues(s).find(([k]) => k === p)
const areas = [
  '比对弯岸',
  '给照片题名',
  '调校航灯',
  '拼回口信',
  '校准潮盘',
  '叠合测绘纸',
  '更换塔牌',
  '核对船规',
  '核验船票',
  '登记末班船',
]
const caption = () => number(s.step + 1) + '　/　10　 ·　 ' + diary[chapter(s.step)]
const listen = (word: string) =>
  button('say:' + word, icon('sound') + ` /${ipa(word)}/`, 'listen', '试听 ' + word)
const revisit = () => s.step === FINAL && s.aligned
function mapTask() {
  if (done(s)) {
    for (const p of ['rock', 'pine', 'light', 'ruin', 'west', 'east', 'watch', 'teeth'] as Place[])
      pin(p, old ? sites[p].word : modern(sites[p].word), sites[p].name, 'names')
    return '末班渡船已靠岸'
  }
  if (guide()) return '让双石与旧画中的村庄对齐'
  if (missing(s)) {
    for (const [p, w] of clues(s)) pin(p, w ? script(w) : sites[p].name, sites[p].name)
    return [
      '比对两处海湾的刻字',
      '查访石塔与两座桥',
      '辨认三块彩釉铭牌',
      '采集报站的三个声音',
      '读出水尺上的潮向',
      '寻找铜管与新旧塔名',
      '比较两种石头的名字',
      '查对水道上的禁令',
      '收集船票上的三枚印',
      '调查两座村庄',
    ][s.step]
  }
  if (s.step === 7 && !s.gate) {
    for (const p of gateChoices) pin(p, sites[p].name, sites[p].name)
    return '选择允许靠泊的水道'
  }
  if (s.step === 8) {
    for (const p of stamps) {
      const n = s.stamp.indexOf(p)
      pin(p, (n < 0 ? '' : n + 1 + ' · ') + sites[p].name, sites[p].name, n < 0 ? '' : 'accent')
    }
    return s.stamp.length === 3 ? '核对验票顺序' : '按出港顺序点选三枚印'
  }
  pin(current().desk, icon(s.step === FINAL ? 'ship' : 'case') + areas[s.step], areas[s.step], 'accent')
  return areas[s.step]
}
function renderHUD() {
  pins = []
  markers.innerHTML = ''
  document.body.classList.toggle('blocked', !!panel)
  document.body.classList.toggle('aligning', guide())
  if (panel) {
    hud.innerHTML = ''
    return
  }
  if (sailing) {
    hud.innerHTML = '<div class="sailing">赤釉台　·　出港信号</div>'
    return
  }
  const objective = mapTask(),
    n = s.step
  const rail = done(s)
    ? ''
    : story
        .map((t, i) => `<i class="${i < n ? 'lit' : i === n ? 'active' : ''}" title="${t.title}"></i>`)
        .join('')
  hud.innerHTML = `<header><div class="brand">${logo}<div><h1>潮汐之后</h1><span>THE LAST FERRY</span></div></div>
 <nav>${round('sound', s.muted ? 'mute' : 'sound', s.muted ? '开启环境声' : '关闭环境声')}${round('help', 'help', '调查指南')}
 ${button('index', icon('ship') + '航程', 'voyages', '调查航程')}${button('notes', icon('book') + '<span>田野笔记</span>' + `<b>${known(s).length}/18</b>`, 'notebook', '田野笔记')}</nav></header>
 ${compass()}
 <div class="tools">${button('all', '全图', 'round', '俯瞰全部岛屿')}${round('in', 'plus', '放大')}${round('out', 'minus', '缩小')}${round('reset', 'focus', '回到本次调查')}</div>
 ${
   guide()
     ? `<aside class="print"><small>画匣　/　大潮前</small>${sketch('old')}<p>双石正对屋脊，灯塔在右。<br>拖动海面，找回画家的视角。</p><div class="meter"><i id="match"></i></div>
 <div class="row">${round('turnL', 'left', '左转')}${button('align', '对齐')}${round('turnR', 'right', '右转')}</div></aside>`
     : ''
 }
 ${n === 8 && !missing(s) ? `<aside class="stub"><small>出港联　/　沿途验票</small><p>${s.stamp.map((p) => sites[p].name).join(' → ') || '灯色 → 水道 → 塔'}</p>${button('undo', '撤销末印', 'link')}</aside>` : ''}
 <footer>
 ${
   done(s)
     ? `<div class="row endingButtons">${button('era', old ? '旧图 · 切至今名' : '今图 · 切至旧名')}${button('ending', '航行手记')}${button('post', '语言学后记')}</div>`
     : `<div class="rail">${rail}</div><div class="chapter"><i></i>${number(n + 1)}　·　${current().title}<i></i></div>`
 }
 ${button('goal', objective + (missing(s) && !guide() ? `<small>${s.visited[n].length} / ${clues(s).length}</small>` : ''), 'goal')}
 <div class="controls">${n === 0 ? (navigator.maxTouchPoints ? '单指旋转 · 双指缩放或平移 · 轻点铭牌' : '拖动旋转　·　滚轮缩放　·　点击铭牌') : done(s) ? '松影群岛　·　NARA' : diary[chapter(n)] + '　/　点任务查线索'}</div></footer>`
  draw()
}
function lex(r: Root) {
  return `<div class="lex">${button('say:' + r, text(r), '', '试听 ' + r)}${confirmed(s, r) ? `<strong>${gloss[r]}</strong><span class="seal">已证</span>` : `<select aria-label="${r} 的释义" data-root="${r}"><option value="">待推测</option>${roots.map((k) => `<option ${s.guesses[r] === gloss[k] ? 'selected' : ''}>${gloss[k]}</option>`).join('')}</select>`}</div>`
}
const glossWord = (w: string) =>
  w
    .split(/[ ·]/)
    .map(
      (r) =>
        s.guesses[
          (({ DA: 'TA', DU: 'TU', ŠI: 'KI' } as Record<string, string>)[r] as Root) || (r as Root)
        ] || '？',
    )
    .join(' · ')
function entry(n: number, p: Place) {
  const [, w, note] = story[n].traces.find(([k]) => k === p)!
  return `<article class="item"><div class="spread"><strong>${sites[p].name}　${w}</strong>${w ? listen(w) : ''}</div>${w ? `<small>${glossWord(w)}</small>` : ''}<p>${note || sites[p].note}</p></article>`
}
function history() {
  return story
    .slice(0, s.step)
    .map(
      (t, i) =>
        `<details><summary>${number(i + 1)}　${t.title}</summary><p>${t.discovery}</p><div class="letter">${t.rule}</div>${t.traces.map(([p]) => entry(i, p)).join('')}</details>`,
    )
    .join('')
}
function notes() {
  const rs = known(s)
  const top = `<div class="tabs">${['词典', '本段拓片', '旧案'].map((v, i) => button('tab:' + i, v, i === tab ? 'chosen' : '')).join('')}</div>`
  const body =
    tab === 0
      ? `<p>点字形可试听。为新词写下猜想，破译后会按证据修订。</p><div class="lexicon">${rs.map(lex).join('')}</div>`
      : tab === 1
        ? (s.visited[s.step] || []).map((p) => entry(s.step, p)).join('')
        : history()
  return top + (body || '<p>这一页还是空的。</p>') + action('close', previous ? '回到调查' : '合上笔记')
}
function travel() {
  return (
    `<p>大潮冲毁了旧码头。新渡船修好了，铜牌上却只剩两个字。找出它通向的村庄，让末班船再开一次。</p>` +
    diary
      .map(
        (d, i) =>
          `<h3>${['Ⅰ', 'Ⅱ', 'Ⅲ'][i]}　${d}</h3>` +
          story
            .map((t, j) =>
              chapter(j) !== i
                ? ''
                : j < s.step
                  ? `<details><summary>✓　${t.title}</summary><p>${t.discovery}</p></details>`
                  : j === s.step
                    ? `<div class="letter">◇　${t.title}<p>${t.lead}</p></div>`
                    : `<div class="future">${number(j + 1)}　·　${t.title}</div>`,
            )
            .join(''),
      )
      .join('') +
    action('close', '回到海图')
  )
}
function inspect(p: Place) {
  const item = record(p),
    site = sites[p]
  const art = ['rock', 'pine', 'light', 'ruin', 'west', 'east'].includes(p)
    ? sketch(old && p === 'west' ? 'old' : old && p === 'east' ? 'village' : p)
    : ''
  if (!item) {
    const word = done(s) ? (old ? site.word : modern(site.word)) : site.word
    return (
      art +
      `<p>${old && p === 'west' ? '松树在屋后，岩柱还在更远处。' : old && p === 'east' ? '新栽的松树还没出现。' : site.note}</p>${word ? `<div class="inscription">${text(word)}${listen(word)}</div>` : ''}` +
      action('close', '回到海面')
    )
  }
  const [, word, note] = item
  const first = s.visited[s.step].length === 1
  const entries = word.split(/[ ·]/).filter((k) => roots.includes(k as Root)) as Root[]
  return (
    (first ? `<div class="letter">${current().lead}</div>` : '') +
    art +
    `<p>${note || site.note}</p>${word ? `<div class="inscription">${word.split(' ').map(text).join('')}${listen(word)}</div>` : ''}
 ${entries.length ? `<div class="lexicon">${entries.map(lex).join('')}</div>` : ''}
 ${action('next', missing(s) ? '调查下一处' : s.step === 7 && !s.gate ? '回海图选择水道' : s.step === 8 ? '回海图验票' : areas[s.step])}
 ${button('close', '返回海图', 'link')}`
  )
}
function sheets() {
  const pairs = ['KA·TA', 'MI·TA', 'RIN·TA', 'TA']
  return `<div class="sheet"><div class="spread"><span>旧图</span><span>今图</span></div>${pairs.map((w) => `<div class="pair">${text(w)}${text(modern(w))}</div>`).join('')}</div>
 <input aria-label="重合图纸" type="range" id="tracing" min="0" max="100" value="0"><small>向右拖动今图，看哪些刻痕没对上。</small>`
}
function tideDial() {
  return `<div class="dial">${levels.map((h, i) => button('time:' + i, `<b style="height:${h * 16 + 5}px"></b>${['卯', '辰', '巳', '午', '未', '申'][i]}<small>${h} 格</small>`, i === s.tide ? 'chosen' : '')).join('')}</div>`
}
function props() {
  switch (s.step) {
    case 1:
      return `<div class="photo">${sketch('ruin')}<small>底片 04　·　松枝后的白塔</small></div>`
    case 2:
      return slides(s.drafts[2]) + '<div class="letter">破镜背面　/　出港用红，回港用白。</div>'
    case 3:
      return `<div class="listening">${readings.map((w, i) => button('say:' + w, icon('sound') + `<b>0${i + 1}</b><small>${['鼻音 → a', '鼻音 → a ↗ i', '塞音 → u'][i]}</small>`)).join('')}</div>`
    case 4:
      return tideChart(levels, s.tide) + tideDial()
    case 5:
      return `<details><summary>查看测绘纸</summary>${sheets()}</details>`
    case 6:
      return `<div class="row sample">${listen('KI·LO')}${icon('arrow')}${listen('ŠI·LO')}</div>
 ${s.drafts[6].every(Boolean) ? `<div class="row sample">试读　${listen(s.drafts[6].slice(0, 2).join('·'))}${listen(s.drafts[6].slice(2).join('·'))}</div>` : ''}`
    case 7:
      return `<div class="dest">所选水道　${sites[s.gate as Place].name}${button('gate', '重选', 'link')}</div>`
    case 8:
      return `<div class="boarding">${s.stamp.map((p, i) => `<div><small>${number(i + 1)}</small>${script(record(p)?.[1] || sites[p].word)}<strong>${sites[p].name}</strong></div>`).join('')}</div>${button('undo', '撤销末印，回到海图', 'link')}`
    case FINAL:
      return `<details><summary>重看大潮前的旧画</summary>${sketch('old')}</details><div class="dest">目的地 ${villages.map((p) => button('port:' + p, sites[p].name, s.port === p ? 'selected' : '')).join('')}</div>`
    default:
      return ''
  }
}
function desk() {
  const t = current(),
    n = s.step,
    d = s.drafts[n],
    lev = Math.min(3, Math.max(hint, s.errors[n] - 1))
  if (n === 5 && !s.traced)
    return '<p>把铜管里的旧图和新纸对齐。有一个字，在有些地方会变，在另一些地方却不会。</p>' + sheets()
  let k = 0,
    options: string[] = [],
    name = ''
  const rows = t.lines
    .map((l) => {
      const fields = l.correct.map(() => {
        const i = k++
        if (slot === i) {
          options = l.keys
          name = l.label
        }
        return button(
          'slot:' + i,
          d[i] ? text(d[i]) : '?',
          i === slot ? 'field active' : 'field',
          '刻痕 ' + (i + 1),
        )
      })
      return `<div class="answer"><small>${l.label}</small><div class="row">${fields.join('')}</div></div>`
    })
    .join('')
  return `<details class="proof"><summary>查看本段线索　·　${t.traces.length} 处</summary>${t.traces.map(([p]) => entry(n, p)).join('')}</details>
 <p>${t.prompt}</p>${props()}${rows}
 ${options.length ? `<div class="choices" aria-label="${name}">${options.map((k) => button('pick:' + k, text(k), 'tile', k)).join('')}</div>` : ''}
 <div role="status">${error ? `<p class="error">${error}</p>` : ''}
 ${lev ? `<div class="letter">${lev < 3 ? t.tips[lev - 1] : t.tips[1] + '　' + solution(n).join(' · ')}</div>` : ''}</div>
 <div class="row verify">${button('hint', '提示 ' + lev + ' / 3', 'link')}${action('solve', n === FINAL ? '恢复航线' : '核对记录')}</div>`
}
function page(p: Panel): [string, string] {
  switch (p) {
    case 'desk':
      return [current().title, desk()]
    case 'discovery': {
      const prev = story[s.step - 1]
      return [
        prev.title,
        `<div class="stampMark">已校订　·　${number(s.step)} / 10</div><p class="storyline">${prev.discovery}</p>
   <div class="letter">${prev.rule}</div><h3>下一步　·　${current().title}</h3><p>${current().lead}</p>${action('close', '继续调查')}`,
      ]
    }
    case 'notes':
      return ['田野笔记', notes()]
    case 'index':
      return ['末班渡船', travel()]
    case 'help':
      return [
        '调查员手册',
        `<p>渡船站的一张铜牌丢了地名。循着照片、口信和航标，找回它通往的村庄。</p>
 <h3>调查海图</h3><p>触屏上单指拖动旋转，双指捏合缩放，两指一起拖动平移。鼠标拖动旋转，滚轮缩放，按住 Shift 或右键拖动平移。全图可看整片海域，点罗盘回到任务地点。点击下方任务追踪下一条线索。Esc 返回。</p>
 <p>点铭牌调查，点刻字或扬声器试听本地合成音。环境音单独开关。所有声音都配有可读线索。点空格再选字，可以改写。</p>
 <small>${saved ? '调查自动保存在当前浏览器。' : '浏览器未允许存档。'}</small>${action('close', '继续调查')}${button('restart', '重新开始', 'link')}`,
      ]
    case 'ending':
      return [
        '末班渡船',
        `<div class="photo">${sketch('old')}<small>西村　/　复航第一日</small></div><p>船长把 MI·DU 念得很慢。一个孩子跟着念，指着岸上问，树呢？</p>
 <p>一位老人拍了拍身下的长凳。“有一棵在这里。你坐着呢。”</p>
 <div class="verse">树林早已消失。<br>但人们每次说出村庄的名字，<br>仍然在说起那片树林。</div>
 ${listen('MI·DU')}${action('close', '查看古今海图')}${button('post', '语言学后记', 'link')}`,
      ]
    case 'post':
      return [
        '语言学后记',
        `<p>树木可以变成船板，地名却会留在人的嘴里。我们把两代人的读法写在同一张图上，才看见它们的联系。</p>
 ${story.map((t, i) => `<h3>${number(i + 1)}　${t.title}</h3><p>${t.rule}</p>`).join('')}
 <div class="row">${listen('MI·TU')}${listen('MI·DU')}</div>
 <p>这趟调查延续李姜梓在 ToneGrove 中拆解地名、在 etb-web 中验证音系推导的方法。口述线索来自 ReVox 对代际传承的关注。纳拉语与群岛均为虚构。</p>${action('close', '回到群岛')}`,
      ]
    case 'restart':
      return [
        '重新开始？',
        `<p>清除本版的调查和笔记，第一版的存档保持不变。</p>${action('clear', '确认重新开始')}${button('close', '取消', 'link')}`,
      ]
    default:
      return [sites[p].name, inspect(p)]
  }
}
function renderPanel(keep = false) {
  const y = keep ? document.querySelector('.paper')?.scrollTop || 0 : 0
  if (!panel) {
    overlay.innerHTML = ''
    return
  }
  const [heading, body] = page(panel)
  overlay.innerHTML = `<div class="scrim" data-a="close"></div><section role="dialog" aria-label="${heading}" class="paper view-${panel} ${keep ? 'still' : ''}">
 <div class="spread"><small class="kicker">${done(s) ? 'NARA　/　归航' : caption()}</small><div class="row">${['desk', ...places].includes(panel) ? round('notes', 'book', '查阅田野笔记') : ''}${round('close', 'close', '返回')}</div></div>
 <h2>${heading}</h2>${body}</section>`
  $('.paper').scrollTop = y
  if (keep && (error || hint)) $('.paper').scrollTop = $('.paper').scrollHeight
}
function open(p: Panel | null) {
  const returning = panel === 'notes' && p === previous
  previous = p === 'notes' ? panel : null
  if (p === 'notes') tab = 0
  panel = p
  if (!returning) {
    error = ''
    hint = 0
    slot = Math.max(0, s.drafts[s.step]?.indexOf('') ?? 0)
  }
  if (!p) {
    worldView.reset(revisit() ? worldView.bearing : undefined)
    if (!done(s) && !missing(s) && !mapSelection() && s.step < FINAL) worldView.target(current().desk)
  } else if (places.includes(p as Place)) worldView.inspect(p as Place)
  else if (p === 'desk') worldView.inspect(current().desk)
  renderHUD()
  renderPanel()
}
function mapSelection() {
  return !missing(s) && ((s.step === 7 && !s.gate) || s.step === 8)
}
function visit(p: Place) {
  if (sailing) return
  if (guide()) return toast('转动群岛，将双石对准画中村庄。')
  if (mapSelection()) {
    if (s.step === 7 && gateChoices.includes(p)) {
      s.gate = p
      save()
      open('desk')
      return
    }
    if (s.step === 8 && stamps.includes(p)) {
      if (s.stamp.includes(p)) s.stamp = s.stamp.filter((x) => x !== p)
      else if (s.stamp.length < 3) s.stamp.push(p)
      save()
      if (s.stamp.length === 3) open('desk')
      else renderHUD()
      return
    }
    return toast('点选地图上带文字的标记。')
  }
  if (!done(s) && !missing(s) && p === current().desk) return open('desk')
  if (!done(s) && !record(p)) {
    const earlier = story.slice(0, s.step).some((t) => t.traces.some(([k]) => k === p))
    if (!earlier)
      return toast(
        p === 'pier' ? '渡船还在等一块有名字的铜牌。' : '这里暂时没有新的铭牌。点下方任务可继续。',
      )
  }
  if (record(p) && !s.visited[s.step].includes(p)) {
    s.visited[s.step].push(p)
    save()
  }
  open(p)
}
function goal() {
  if (done(s)) return open('ending')
  if (s.step === FINAL && !s.aligned) return turnToward()
  const p = missing(s)
  if (p) return visit(p)
  if (mapSelection() && s.stamp.length < 3) {
    open(null)
    if (s.step === 7) toast('根据船规，选择一处可以靠泊的水道。')
    return
  }
  open('desk')
}
function submit() {
  const n = s.step
  error = solve(s)
  save()
  if (error) {
    renderPanel(true)
    return
  }
  if (n === FINAL) {
    sailing = true
    open(null)
    worldView.stage(s.step, false, true)
    const signal = $('.sailing')
    window.setTimeout(() => (signal.textContent = '潮门　·　水道已开'), 1100)
    window.setTimeout(() => (signal.textContent = '礁上瞭塔　·　内湾通航'), 1870)
    window.setTimeout(() => (signal.textContent = '末班渡船　·　启航'), 3080)
    window.setTimeout(() => {
      sailing = false
      open('ending')
    }, 8780)
  } else {
    worldView.stage(s.step)
    worldView.water(0)
    worldView.reset()
    open('discovery')
  }
}
function turnToward() {
  if (worldView.near) {
    s.aligned = true
    save()
    worldView.align()
    renderHUD()
    toast('旧画对齐了。去两座村庄看看。')
  } else worldView.turn(delta(worldView.angle) < 0 ? 1 : -1)
}
document.addEventListener('click', (e) => {
  const el = (e.target as Element).closest<HTMLElement>('[data-a]')
  if (!el || sailing) return
  const [a, v] = el.dataset.a!.split(':')
  if (a === 'say') {
    try {
      readAloud(v)
      el.classList.remove('speaking')
      void el.offsetWidth
      el.classList.add('speaking')
    } catch {
      toast('无法播放声音。可根据下方的转写和口形继续。')
    }
    return
  }
  if (!s.muted && a !== 'sound' && window.AudioContext) {
    sound(true)
    rustle(a === 'pick' || a === 'solve')
  }
  switch (a) {
    case 'visit':
      // The chart handles physical taps on pointerup. Keep keyboard activation.
      if (e.detail === 0) return visit(v as Place)
      return
    case 'close':
      return open(previous)
    case 'goal':
    case 'next':
      return goal()
    case 'notes':
    case 'help':
    case 'index':
    case 'restart':
    case 'ending':
    case 'post':
      return open(a)
    case 'reset':
      return worldView.reset(revisit() ? worldView.bearing : undefined)
    case 'all':
      return worldView.all()
    case 'in':
    case 'out':
      return worldView.scale(a === 'in' ? 1.18 : 1 / 1.18)
    case 'sound':
      if (!window.AudioContext) return toast('此浏览器不支持音效')
      s.muted = !s.muted
      sound(!s.muted)
      if (s.muted) stopReading()
      save()
      renderHUD()
      return
    case 'tab':
      tab = +v
      renderPanel()
      return
    case 'pick': {
      const d = s.drafts[s.step]
      d[slot] = v
      const next = d.indexOf('')
      slot = next < 0 ? (slot + 1) % d.length : next
      error = ''
      break
    }
    case 'slot':
      slot = +v
      break
    case 'solve':
      return submit()
    case 'hint':
      hint = Math.min(3, Math.max(hint, s.errors[s.step] - 1) + 1)
      break
    case 'align':
      return turnToward()
    case 'turnR':
    case 'turnL':
      return worldView.turn(a === 'turnR' ? 1 : -1)
    case 'port':
      s.port = v as Place
      error = ''
      break
    case 'undo':
      s.stamp.pop()
      save()
      open(null)
      return
    case 'gate':
      s.gate = ''
      save()
      open(null)
      return
    case 'time':
      s.tide = +v
      worldView.water(0.046 * levels[s.tide])
      error = ''
      break
    case 'era':
      old = !old
      worldView.stage(s.step, old)
      renderHUD()
      return
    case 'clear':
      s = { ...fresh(), muted: s.muted }
      old = false
      save()
      worldView.stage(0)
      worldView.water(0)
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
    $('.sheet').style.setProperty('--shift', '-' + el.value + '%')
    if (+el.value === 100 && !s.traced) {
      s.traced = true
      save()
      window.setTimeout(() => {
        if (panel === 'desk' && s.step === 5 && s.traced) renderPanel()
      }, 800)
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
worldView.stage(s.step)
if (s.step === 4) worldView.water(0.046 * levels[s.tide])
open(null)
