export const roots = ['KA', 'MI', 'LO', 'TA', 'TU'] as const
export type Root = (typeof roots)[number]
export const gloss: Record<Root, string> = { KA: '岩石', MI: '树林', LO: '海湾', TA: '塔', TU: '村庄' }
export const sites = {
  rock: {
    name: '双石岬',
    x: -5.3,
    z: -1.5,
    word: 'KA·LO',
    note: '两根玄武岩柱立在水边。海水绕过岬角，深入一道弧形的岸线。',
  },
  pine: {
    name: '东岸松林',
    x: 5.2,
    z: -1.55,
    word: 'MI·LO',
    note: '松针落在水里。和西边一样，陆地在这里围出一片平静的水面。',
  },
  light: {
    name: '北方灯塔',
    x: 0,
    z: -4.4,
    word: 'KA·TA',
    note: '白塔直接筑在裸露的玄武岩上。塔基的石头和西岸的岩柱有相同的纹理。',
  },
  ruin: {
    name: '旧塔遗址',
    x: 0,
    z: 0,
    word: 'MI·TA',
    note: '旧照片上，松树围着一座高塔。如今只剩下基座。',
  },
  pier: { name: '渡船站', x: 0, z: 3.65, word: '', note: '一艘渡船静静地等在栈桥边。' },
  west: { name: '西村', x: -3.65, z: 3.5, word: 'MI·TU', note: '村后的草地露出了几圈树桩。' },
  east: {
    name: '东村',
    x: 4.65,
    z: 3.5,
    word: 'KA·TU',
    note: '松林里的屋舍依着岩石而建，树干还很细。',
  },
}
export type Place = keyof typeof sites
export const evidence: Place[] = ['rock', 'pine', 'light']
export const villages: Place[] = ['west', 'east']
export const bearing = Math.atan2(sites.west.x - sites.rock.x, sites.west.z - sites.rock.z)
export const delta = (a: number) => Math.atan2(Math.sin(a - bearing), Math.cos(a - bearing))
export type SoundChange = (word: string) => string
export const modern: SoundChange = (word) => word.replace(/([AIUO]·?)T(?=[AIUO])/g, '$1D')
export const pairs = ['KA·TA', 'MI·TA', 'KA·LO', 'TA']
export const tasks = ['林间的塔', '校订测绘簿', '最后的航线']
export type Puzzle = 0 | 1 | 2 | 3
export type GameState = {
  act: Puzzle
  seen: Place[]
  guesses: Partial<Record<Root, string>>
  slips: number[]
  traced: boolean
  aligned: boolean
  port: '' | 'west' | 'east'
  drafts: string[][]
  muted: boolean
}
export const fresh = (): GameState => ({
  act: 0,
  seen: [],
  guesses: {},
  slips: [0, 0, 0],
  traced: false,
  aligned: false,
  port: '',
  drafts: [
    ['', ''],
    ['', '', ''],
    ['', '', ''],
  ],
  muted: true,
})
export const key = 'nara-tide-1'
export function restore(json: string | null): GameState {
  try {
    const s: GameState = JSON.parse(json || 'null')
    if (
      !s ||
      ![0, 1, 2, 3].includes(s.act) ||
      !Array.isArray(s.seen) ||
      !s.seen.every((p) => Object.hasOwn(sites, p)) ||
      !s.guesses ||
      !roots.every((r) => !s.guesses[r] || Object.values(gloss).includes(s.guesses[r]!)) ||
      !['', 'east', 'west'].includes(s.port) ||
      ![0, 1, 2].every(
        (i) =>
          Number.isInteger(s.slips[i]) &&
          s.drafts[i].length === (i ? 3 : 2) &&
          s.drafts[i].every((v) => typeof v === 'string' && /^[A-Z]{0,2}$/.test(v)),
      )
    )
      return fresh()
    return s
  } catch {
    return fresh()
  }
}
export const surveyed = (s: GameState) => evidence.every((p) => s.seen.includes(p))
export const known = (s: GameState) =>
  roots.filter((r) =>
    s.act > 0
      ? r !== 'TU' || s.traced
      : s.seen.some((p) => evidence.includes(p) && sites[p].word.includes(r)),
  )
export function solve(s: GameState): string {
  const a = s.act,
    d = s.drafts[a]
  if (a === 3) return ''
  if (a === 0 && !surveyed(s)) return '还缺一些现场记录。先调查海图上的三块铭牌。'
  if (a === 1 && !s.traced) return '先把两张测绘纸完全重叠。'
  if (a === 2 && (!s.aligned || !s.port)) return '先对齐旧画，在海图上选一处村庄。'
  if (d.includes('')) return '还有空缺的刻痕。'
  const answer = [
    sites.ruin.word.split('·'),
    ['T', 'D', 'T'],
    ['MI', ...modern(sites.west.word).split('·')],
  ][a]
  if (answer.some((v, i) => v !== d[i]) || (a === 2 && s.port !== 'west')) {
    s.slips[a]++
    return ['照片与题名对不上。', '有一处读音和测绘记录不符。', '航线尚未接通。检查位置、旧名和新名。'][
      a
    ]
  }
  for (const r of roots.slice(0, a ? 5 : 4)) s.guesses[r] = gloss[r]
  s.act = (a + 1) as Puzzle
  return ''
}
