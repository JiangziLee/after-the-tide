// One coast, one missing name. The order of the first seven anchors belongs to v1's geometry.
export const gloss = {
  KA: '岩石',
  MI: '树林',
  LO: '海湾',
  TA: '塔',
  RIN: '桥',
  RA: '红',
  AI: '白',
  SU: '灯',
  NA: '船',
  NAI: '潮',
  NE: '雾',
  KU: '水道',
  LA: '上涨',
  LU: '退落',
  TU: '村庄',
  KI: '暗礁',
  RI: '靠泊',
  HA: '禁止',
}
export type Root = keyof typeof gloss
export const roots = Object.keys(gloss) as Root[]
function site(
  name: string,
  x: number,
  z: number,
  h: number,
  r: number,
  top: number,
  word: string,
  note: string,
) {
  return { name, x, z, h, r, top, word, note }
}
export const sites = {
  rock: site(
    '双石岬',
    -5.3,
    -1.5,
    1,
    2.35,
    3.55,
    'KA·LO',
    '两根石柱守在水边。岸线弯回去，抱住一片风吹不到的水。',
  ),
  pine: site(
    '东岸松林',
    5.2,
    -1.55,
    0.85,
    2.4,
    2.98,
    'MI·LO',
    '脚下全是松针。岸线也像手臂一样弯着，跟双石岬那边很像。',
  ),
  light: site(
    '北方灯塔',
    0,
    -4.4,
    1.34,
    2.03,
    5.18,
    'KA·TA',
    '塔基直接凿在玄武岩里。守塔人把旧相册放在窗下，照片背面只剩两个针孔。',
  ),
  ruin: site(
    '旧塔遗址',
    0,
    0,
    0.45,
    1.03,
    1.52,
    'MI·TA',
    '相册里从这里拍到过一整片树冠。现在只剩半圈砖墙和一只生锈的箱子。',
  ),
  pier: site(
    '渡船站',
    0,
    3.65,
    0.48,
    1.42,
    1.93,
    'NA',
    '末班船一直系在栈桥边。轮机每天都试一次。候船室里，回程那一栏空了六十年。',
  ),
  west: site(
    '西村',
    -3.65,
    3.5,
    0.65,
    1.91,
    1.96,
    'MI·TU',
    '屋后长着一圈草。拨开才看见树桩。门廊用的木头上，还有一股淡淡的松脂味。',
  ),
  east: site(
    '东村',
    4.65,
    3.5,
    0.63,
    1.86,
    2.21,
    'KA·TU',
    '松林里埋着几块大石。屋前的纪念碑上写着，第一株松树栽在大潮后的第七年。',
  ),
  trestle: site(
    '松木长桥',
    -9.35,
    -4.8,
    0.74,
    1.71,
    2.65,
    'MI·RIN',
    '松林被一道潮沟切断。窄桥从树影中穿过去，木板上留着车轮的磨痕。',
  ),
  span: site(
    '石拱桥',
    -5.61,
    -6.72,
    1.06,
    1.83,
    2.58,
    'KA·RIN',
    '石头削成楔形，合成一道拱。桥与松木长桥同岁。两块牌的末尾完全一样。',
  ),
  pearl: site(
    '白瓷台',
    -1.87,
    -8.85,
    0.93,
    1.67,
    3.74,
    'AI·SU',
    '乳白的玻璃罩下有一盏灯。它照着浅滩，旧时替回港的船引路。',
  ),
  ruby: site(
    '赤釉台',
    2.74,
    -8.93,
    1.09,
    1.9,
    3.94,
    'RA·SU',
    '玻璃罩是红色的。两座灯台所用的灯芯出自同一家铺子。',
  ),
  yard: site(
    '修船滩',
    7.31,
    -6.62,
    0.56,
    2.14,
    2.87,
    'RA·NA',
    '刷红漆的小船还没有下水。匠人指指船身，又指了指北边同色的灯罩。',
  ),
  mist: site(
    '雾哨',
    10.18,
    -2.78,
    1.13,
    1.72,
    3.51,
    'NE·KU',
    '狭窄的两岸常年起雾。守哨人念起这段水路的名字，第一个词读作 ne。',
  ),
  throat: site(
    '潮门',
    10.51,
    1.44,
    0.74,
    1.66,
    2.98,
    'NAI·KU',
    '海水挤过两岸之间的狭道。第一段从 a 滑向 i，守哨人的手指也沿着潮痕滑过去。',
  ),
  high: site(
    '上水阶',
    9.3,
    5.46,
    0.83,
    1.81,
    2.84,
    'NAI·LA',
    '同一根水尺，清晨只湿了一格，正午淹了三格。刻字的最后一笔向上挑。',
  ),
  low: site(
    '下水阶',
    5.85,
    8.57,
    0.6,
    1.73,
    2.56,
    'NAI·LU',
    '午后，水线从三格降到一格。最下一级台阶露出一枚铜环。',
  ),
  register: site(
    '沉没的户碑',
    1.6,
    9.9,
    0.49,
    2.01,
    2.54,
    'TU',
    '一排小屋的浮雕下刻着同一个记号。老测绘员给每一处有人居住的村落都盖了这枚戳。',
  ),
  teeth: site(
    '沉齿滩',
    -2.81,
    9.95,
    0.63,
    1.71,
    1.96,
    'KI·LO',
    '黑色尖石藏在海面之下，和高出水面的双石不同。古图把这片海湾涂成黑点。',
  ),
  watch: site(
    '礁上瞭塔',
    -7.15,
    8.31,
    1.13,
    1.8,
    3.58,
    'KI·TA',
    '刻在塔门上的旧字还能辨认。下面另贴一张新纸，连第一个音都改了。',
  ),
  steps: site(
    '系船阶',
    -9.56,
    4.27,
    0.53,
    1.62,
    2.05,
    'RI',
    '船夫将缆绳打个活结，挂在这块牌子下。所有正常开放的泊位都有它。',
  ),
  shoal: site(
    '封港石',
    -10.48,
    -0.1,
    0.84,
    1.75,
    2.76,
    'KI·KU',
    '一条铁链横在暗礁水道入口。这里的石牌比系船阶多了一个小印。',
  ),
}
export type Place = keyof typeof sites
export const places = Object.keys(sites) as Place[]
export const villages: Place[] = ['west', 'east']
export const bearing = Math.atan2(sites.west.x - sites.rock.x, sites.west.z - sites.rock.z)
export const delta = (a: number) => Math.atan2(Math.sin(a - bearing), Math.cos(a - bearing))
export const modern = (w: string) => w.replace(/([AEIOU]·?)T(?=[AEIOU])/g, '$1D').replace(/KI/g, 'ŠI')
export const ipa = (w: string) =>
  w.toLowerCase().replaceAll('š', 'ʃ').replaceAll('ai', 'ai̯').replaceAll('r', 'ɾ').replaceAll('·', '.')
export const diary = ['岸上的刻字', '潮下的名字', '归航的方向']
type Trace = [Place, string, string?]
type Step = {
  title: string
  lead: string
  traces: Trace[]
  learn: Root[]
  desk: Place
  prompt: string
  lines: { label: string; correct: string[]; keys: string[] }[]
  tips: [string, string]
  discovery: string
  rule: string
}
function line(label: string, solution: string, options: string) {
  return { label, correct: solution.split(' '), keys: options.split(' ') }
}
export const story: Step[] = [
  {
    title: '两道弯岸',
    lead: '渡船站托你辨认一块铜牌。大潮冲掉了目的地，只剩半行刻字。这趟船已停了六十年。先找两张有相同岸线的旧图。',
    traces: [
      ['rock', 'KA·LO'],
      ['pine', 'MI·LO'],
    ],
    learn: ['KA', 'MI', 'LO'],
    desk: 'pier',
    prompt: '两张海图的图例脱落了。把相同的地貌归在一处，再认出各自独有的部分。',
    lines: [
      line('两地共有的海湾', 'LO', 'MI KA LO'),
      line('西边的石柱　／　东边的松树', 'KA MI', 'LO MI KA'),
    ],
    tips: ['两张图上重复的字，指两处都有的东西。', 'LO 在两个地名里都出现。比较左边剩下的部分。'],
    discovery:
      '船长把两张图摊在长凳上。凳面上有一圈圈年轮，和图里那片松林一样密。接缝里滑出一张小照片，林间露出一座白塔。照片角落有个铅笔画的圈。',
    rule: '把相同位置的成分互换，可以分离出词义。KA 和 MI 描写特征，LO 给出地点类别。',
  },
  {
    title: '林间的塔',
    lead: '照片背面写着“底片存放处见桥牌”。循着桥和塔的名字去找。',
    traces: [
      ['light', 'KA·TA'],
      ['trestle', 'MI·RIN'],
      ['span', 'KA·RIN'],
    ],
    learn: ['TA', 'RIN'],
    desk: 'ruin',
    prompt: '底片按“拍摄地点、送洗处”两栏编号。照片拍的是松林中的塔，送洗处是石桥。照旧图刻写。',
    lines: [
      line('照片题名', 'MI TA', 'RIN KA LO TA MI'),
      line('送洗处首字　·　□ RIN', 'KA', 'LO MI KA'),
    ],
    tips: [
      '先排除熟悉的岩石和树林。两个桥名的后一段相同。',
      '北方塔名后半是 TA。把它前面的岩石换成树林。',
    ],
    discovery:
      '灯塔重新亮了。光柱落到旧塔基座上，铁箱里躺着一面破镜和三片玻璃。镜背写着“出港用红，回港用白”。',
    rule: '纳拉语复合地名的中心语在右。MI·TA 指塔，MI·RIN 指桥。RIN 的 /n/ 是韵尾。',
  },
  {
    title: '出港的颜色',
    lead: '同一张底片正反叠印，只有用出港的灯色才能分出那条航线。调查镜片和船漆。',
    traces: [
      ['pearl', 'AI·SU'],
      ['ruby', 'RA·SU'],
      ['yard', 'RA·NA'],
    ],
    learn: ['RA', 'AI', 'SU', 'NA'],
    desk: 'ruby',
    prompt: '调整镜框。左镜刻出港用的灯，右镜刻回港的小船。灯与船的颜色都遵照镜背的约定。',
    lines: [
      line('出港　·　红灯', 'RA SU', 'SU NA AI RA'),
      line('回港　·　白船', 'AI NA', 'RA NA AI SU'),
    ],
    tips: ['两盏灯颜色不同。比较红船和红灯。', 'SU 指灯，NA 指船。修饰颜色的字放前面。'],
    discovery:
      '红光透过玻璃，船的倒影消失了。航线上显出一道窄口。恰好这时，旧报站机卷起一圈褐色的带子。',
    rule: 'RA 能修饰不同的名词。AI 中的两个字母合读一个双元音 /ai̯/，声音从 a 滑向 i。',
  },
  {
    title: '被海风吞掉的一拍',
    lead: '报站机上只有一段口信。“船，过……水道。”雾哨与潮门各留了一份试音。',
    traces: [
      ['yard', 'NA', '匠人敲了敲船底。仅有的一个元音停在 a，舌头没有继续滑动。'],
      ['mist', 'NE·KU'],
      ['throat', 'NAI·KU'],
    ],
    learn: ['NAI', 'NE', 'KU'],
    desk: 'mist',
    prompt:
      '听三个片段，按原顺序放回。第一段是船，第二段是水道的限定词，第三段指水道本身。也可按发音记录推断。',
    lines: [line('报站带　Ⅰ　·　Ⅱ　·　Ⅲ', 'NA NAI KU', 'NA KU NE AI NAI')],
    tips: [
      '比较 NA 和 NAI 的尾部。第二段声音最后收向 i。',
      '第二段是潮，雾的元音是 e。两种水道都以 KU 结束。',
    ],
    discovery:
      '“船，过潮门。”船长在航图上描了一道细线。可旧日的门比现在窄，得等水位恰好露出门下的门牌。',
    rule: 'NA /na/ 与 NAI /nai̯/ 的韵核不同。NAI 只有一个音节。NE /ne/ 也不能代替它。',
  },
  {
    title: '水尺上的空格',
    lead: '同一水位每日经过两次。报站带尾端还有两声滴水，间隔里有人说“铜环刚露出来”。',
    traces: [
      ['high', 'NAI·LA'],
      ['low', 'NAI·LU'],
      ['throat', 'KU', '门上的检修簿写着，铜环在第二格。它刚刚露出来时，上一刻还泡在水里。'],
    ],
    learn: ['LA', 'LU'],
    desk: 'throat',
    prompt: '转动潮盘，把指针停在水面刚降到第二格的一刻。拼出当时的水情。',
    lines: [line('水情记录', 'NAI LU', 'LA NA LU NAI')],
    tips: ['第二格有两个时刻。比较前一格水位。', '从三格降到二格，取落潮的一刻。下水阶的末字是 LU。'],
    discovery:
      '水退了。门下露出密密的屋顶线条。有人把全村门牌的拓片塞进一根铜管，在盖上画了一排小房子。',
    rule: 'NAI 在前，后面是描述变化的谓语。LA 和 LU 只差一个元音，表达相反的潮向。',
  },
  {
    title: '一块牌，两代人',
    lead: '小屋戳也出现在渡船残牌的最右侧。把铜管里的旧图与今天的测绘纸覆在一起。',
    traces: [
      ['register', 'TU'],
      ['span', 'RIN·TA', '桥上的小塔在古今两份桥志里都写 RIN·TA。桥名最后的 N 清晰可辨。'],
      ['light', 'KA·DA', '今天的守塔人读 KA·DA。塔顶还留着最早的 KA·TA。'],
    ],
    learn: ['TU'],
    desk: 'register',
    prompt: '补齐今图。把分隔点两边连读，比较单独的 T、N 后的 T 和两个元音之间的 T。',
    lines: [
      line('TU → □U　／　KA·TU → KA·□U', 'T D', 'D T'),
      line('RIN·TA → RIN·□A　／　AI·TA → AI·□A', 'T D', 'T D'),
    ],
    tips: ['T 右边都有元音。看它左边有没有元音。', 'A、I、U、O、E 是元音。N 不是，开头也没有左邻音。'],
    discovery:
      '残牌上的 TU 是“村庄”。领航册上的两个村名都磨掉了前半段，旁边却各有一道刻痕。一道像高高的岩柱，另一道只露出尖角。',
    rule: '旧 T 在两元音之间浊化为 D。RIN 以辅音结尾，阻断浊化。单独的 TU 也不变。',
  },
  {
    title: '水下的石头',
    lead: '如果把暗礁听成岩石，就会认错航标。水下尖石和双石岬，在老水手口中只差一个元音。',
    traces: [
      [
        'teeth',
        'KI·LO',
        '旧图 KI·LO。船工现在把这个湾叫 ŠI·LO。Š 是“嘘”一声时的摩擦音，音标写作 [ʃ]。',
      ],
      ['rock', 'KA·LO', '双石岬高出水面，老人和孩子都叫它 KA·LO。'],
      ['shoal', 'ŠI·KU', '封港石脚下全是看不见的尖礁。漫过石头的水道从 KI·KU 变成了 ŠI·KU。'],
    ],
    learn: ['KI'],
    desk: 'watch',
    prompt: '更换两座瞭塔的报站牌。旧图上，暗礁塔写 KI·TA，岩石塔写 KA·TA。要同时考虑 K 和 T 的变化。',
    lines: [
      line('暗礁塔　·　今音', 'ŠI DA', 'KA ŠI KI TA DA'),
      line('岩石塔　·　今音', 'KA DA', 'KI TA KA DA ŠI'),
    ],
    tips: [
      '只有 K 后紧跟 I 的时候，才换成 Š。别把 KA 也改掉。',
      '两座塔的 T 左右都有元音。新名都以 DA 收尾。',
    ],
    discovery:
      '报站机终于与礁上的灯对上了。看守从灯座里取出一张船规。有人用炭笔描粗了末尾的小印，生怕后来的人看漏。',
    rule: 'KI 变 ŠI，KA 和 KU 保留 K。这是受后接前元音制约的腭化演变。另一条浊化规则仍可在同一个词内生效。',
  },
  {
    title: '多出来的印',
    lead: '旧船规说“顺着允许停靠的水道找画匣”。两道门的动作后面，只有一处多了一枚小印。',
    traces: [
      ['steps', 'RI'],
      ['shoal', 'ŠI·KU RI HA', '铁链封住了水道。一个老人指着末尾的 HA，摆了摆手。'],
      ['throat', 'NAI·KU RI', '潮门退水后，船夫把缆绳拴到铜环上。余下的字都和系船阶一致。'],
    ],
    learn: ['RI', 'HA'],
    desk: 'steps',
    prompt: '确认所选水道允许系缆，再用今音重刻另一道规条。“暗礁水道禁止靠泊”。',
    lines: [line('地点　／　动作　／　禁令', 'ŠI KU RI HA', 'NAI KI KU ŠI HA RI')],
    tips: [
      '比较两条水道最后的字。HA 的位置也有意义。',
      '先写水道名，再写靠泊，最后才是禁止。回到可以系缆的潮门。',
    ],
    discovery:
      '打开画匣，湿纸上浮着双石和一座塔。背面是三枚淡印。船长说，旧时内湾开船，得先等外海三处依次点灯。',
    rule: 'RI 是靠泊，HA 是后置的禁令标记。它作用在前面的动作上。只有看完末尾，才能决定是否允许靠泊。',
  },
  {
    title: '票背的三枚章',
    lead: '画还没有干。先沿着票背的三枚章，还原出港时点灯的顺序。别让回港的白灯混进来。',
    traces: [
      ['ruby', 'RA·SU', '验票钳刻着红灯。出港先验灯色，返程用白灯。'],
      ['watch', 'ŠI·DA', '瞭塔收到潮门放行的信号才盖章。盖了这一枚，内湾的船才能开。'],
      ['throat', 'NAI·KU', '这里的印在纸的正中，印边有两道铜环压出的弧线。'],
    ],
    learn: [],
    desk: 'pier',
    prompt: '核对出港票上的三枚章。回港的白灯和封闭的水道不应出现在这张票上。',
    lines: [],
    tips: ['第一枚是出港灯，最后一枚在礁石上。', '赤釉台 → 潮门 → 礁上瞭塔。'],
    discovery:
      '船票叠回画背，刚好补全被水晕开的那排松树。有人写着“要是他们长大时树已不在，就把双石和灯塔画得高一点”。',
    rule: '同一段航程，去程和返程使用的指示物不同。说话者所在的地点与行进方向，为这些省略的短语补足了语境。',
  },
  {
    title: '消失的村庄',
    lead: '双石在屋后，灯塔在右。转动海图对齐旧画。先看当年的树，再决定今天去哪里。',
    traces: [
      ['west', '', '房后有一圈矮树桩，年轮在同一年戛然而止。'],
      ['east', '', '树还年轻。碑文说大潮七年后才有了这片林子。'],
    ],
    learn: [],
    desk: 'pier',
    prompt: '铜牌属于画里那个村庄。复原旧名，再以今天的读音报站。最后写下允许靠泊的那条水道。',
    lines: [
      line('旧牌　□ · TU', 'MI', 'KA MI KI RIN'),
      line('今名', 'MI DU', 'TU KA ŠI DU MI DA'),
      line('靠泊口令', 'NAI KU RI', 'HA RI NAI NA KU ŠI'),
    ],
    tips: [
      '双石正下方的村子，旧时长着松树。靠泊口令没有否定。',
      '西村。旧图用树林的 MI，村名里的 T 在元音之间变 D。',
    ],
    discovery: '船长念了一遍新名字。岸上有人接过后半句。',
    rule: '地名可以比地貌活得更久。今天的树林在东岸，保留林名的却是西村。',
  },
]
export const FINAL = story.length - 1
export const ticket: Place[] = ['ruby', 'throat', 'watch']
export const gateChoices: Place[] = ['shoal', 'mist', 'throat']
export const stamps: Place[] = ['pearl', 'ruby', 'throat', 'watch', 'shoal']
export const levels = [1, 2, 3, 2, 1, 0]
export const readings = ['NA', 'NAI', 'KU']
export const key = 'after-tide:last-ferry:1'
export type GameState = {
  step: number
  visited: Place[][]
  drafts: string[][]
  errors: number[]
  guesses: Partial<Record<Root, string>>
  muted: boolean
  tide: number
  traced: boolean
  aligned: boolean
  stamp: Place[]
  port: Place | ''
  gate: Place | ''
}
export function fresh(): GameState {
  return {
    step: 0,
    visited: story.map(() => []),
    drafts: story.map((t) => t.lines.flatMap((l) => l.correct.map(() => ''))),
    errors: story.map(() => 0),
    guesses: {},
    muted: true,
    tide: 0,
    traced: false,
    aligned: false,
    stamp: [],
    port: '',
    gate: '',
  }
}
export const done = (s: GameState) => s.step === story.length
export const chapter = (n: number) => (n < 3 ? 0 : n < 7 ? 1 : 2)
export const clues = (s: GameState) => story[s.step]?.traces || []
export const missing = (s: GameState) => clues(s).find(([p]) => !s.visited[s.step].includes(p))?.[0]
export const confirmed = (s: GameState, r: Root) => story.findIndex((t) => t.learn.includes(r)) < s.step
export const known = (s: GameState) =>
  roots.filter(
    (r) => confirmed(s, r) || (story[s.step]?.learn.includes(r) && s.visited[s.step].length > 0),
  )
export const solution = (i: number) => story[i].lines.flatMap((l) => l.correct)
export function restore(json: string | null): GameState {
  try {
    const s: GameState = JSON.parse(json || 'null')
    if (
      !s ||
      !Number.isInteger(s.step) ||
      s.step < 0 ||
      s.step > story.length ||
      !s.guesses ||
      Array.isArray(s.guesses) ||
      typeof s.guesses !== 'object' ||
      !Object.entries(s.guesses).every(
        ([r, v]) => roots.includes(r as Root) && Object.values(gloss).includes(v),
      ) ||
      ![s.muted, s.traced, s.aligned].every((v) => typeof v === 'boolean') ||
      !Number.isInteger(s.tide) ||
      levels[s.tide] === undefined ||
      !(s.port === '' || villages.includes(s.port)) ||
      !(s.gate === '' || gateChoices.includes(s.gate)) ||
      !Array.isArray(s.stamp) ||
      s.stamp.length > 3 ||
      new Set(s.stamp).size !== s.stamp.length ||
      s.stamp.some((p) => !stamps.includes(p)) ||
      (s.step > 5 && !s.traced) ||
      (s.step > 7 && s.gate !== 'throat') ||
      (s.step > 8 && s.stamp.join() !== ticket.join()) ||
      (s.step > FINAL && (!s.aligned || s.port !== 'west')) ||
      !story.every(
        (t, i) =>
          Array.isArray(s.visited[i]) &&
          s.visited[i].every((p) => t.traces.some(([a]) => p === a)) &&
          Number.isInteger(s.errors[i]) &&
          s.errors[i] >= 0 &&
          s.drafts[i].length === solution(i).length &&
          s.drafts[i].every(
            (x, j) => x === '' || t.lines.flatMap((l) => l.correct.map(() => l.keys))[j].includes(x),
          ),
      )
    )
      return fresh()
    return s
  } catch {
    return fresh()
  }
}
export function solve(s: GameState) {
  const n = s.step
  if (done(s)) return ''
  if (n === FINAL && !s.aligned) return '先让双石对准画里的村庄。'
  if (missing(s)) return '还有一处证据没有看过。'
  if (n === 5 && !s.traced) return '请把两张图纸完整叠合。'
  if (n === 7 && !s.gate) return '还没有标出可以靠泊的水道。'
  if (n === FINAL && !s.port) return '请先选定一座村庄。'
  if ((n === 8 && s.stamp.length < 3) || s.drafts[n].includes('')) return '还有空白的印位。'
  function fail(text: string) {
    s.errors[n]++
    return text
  }
  if (n === 4 && s.tide !== 3) return fail('水尺还没对上。注意水位和涨落方向。')
  if (n === 7 && s.gate !== 'throat') return fail('这道水路没有准许系船的记录。')
  if (n === 8 && s.stamp.join() !== ticket.join()) return fail('验票顺序不符。检查灯色和铁链。')
  if (n === FINAL && s.port !== 'west') return fail('画里的双石没有落在这座村庄后面。')
  if (solution(n).some((v, i) => s.drafts[n][i] !== v))
    return fail(
      [
        '两道弯岸有一块图例放反了。',
        '照片和送洗处对不上。',
        '镜片里还有两个船影。',
        '再比较第二段的收尾。',
        '报站带的潮向与水情不同。',
        'T 左边是元音、辅音，还是空白？',
        '两种变化都检查过了吗？',
        '禁令里的小印应该落在哪里？',
        '',
        '铜牌、今音和靠泊口令尚未对上。',
      ][n],
    )
  for (const r of story[n].learn) s.guesses[r] = gloss[r]
  s.step++
  return ''
}
