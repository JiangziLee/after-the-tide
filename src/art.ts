const strokes = {
  R: 'M3 25V3L17 10L3 16L16 24M10 21V26',
  S: 'M17 3L3 10L17 18L3 25M8 8L16 12',
  Š: 'M6 2L10 5L14 2M17 7L3 12L17 20L3 26M8 11L16 15',
  N: 'M2 23V5L17 23V5M2 15L8 11',
  E: 'M17 3L4 8V20L17 25M4 14H15M10 6V21',
  H: 'M3 4V25M17 4V25M3 10L17 17M3 17L17 10',
  K: 'M4 3V25M17 3L4 16L17 23M9 11V3',
  A: 'M2 23L10 4L18 23M6 15H14M10 16V26',
  M: 'M3 24V6L10 14L17 6V24M10 14V22',
  I: 'M10 3V25M3 10L10 4L17 10M5 21L10 25L15 21',
  L: 'M4 3V24L17 18M4 16L15 11',
  O: 'M10 3L18 14L10 25L2 14ZM10 11V17',
  T: 'M2 5H18M10 5V25M3 12L10 17L17 12',
  U: 'M3 4V16L10 24L17 16V4M10 6V16',
  D: 'M4 3V25L17 14ZM4 14H10',
}
export type Glyph = keyof typeof strokes
export function script(word: string, ink = 'currentColor') {
  const w = word.length * 23
  return `<svg class="script" viewBox="0 0 ${w} 28" width="${w}" height="28" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke="${ink}" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${[...word].map((ch, i) => `<g transform="translate(${23 * i + 1},0)">${ch === '·' ? '<circle cx="10" cy="14" r="1.6"/>' : `<path d="${strokes[ch as Glyph] || 'M3 24H17'}"/>`}</g>`).join('')}</svg>`
}
export function text(word: string) {
  return `<span class="paired">${script(word)}<span>${[...word].map((ch) => `<i>${ch}</i>`).join('')}</span></span>`
}
const icons: Record<string, string> = {
  book: 'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21 M5 9L9 10 M5 13L9 14 M15 10L19 9 M15 14L19 13',
  sound: 'M3 9H7L12 5V19L7 15H3Z M16 9Q19 12 16 15M19 5Q25 12 19 19',
  mute: 'M3 9H7L12 5V19L7 15H3Z M16 9L22 15M22 9L16 15',
  close: 'M5 5L19 19M19 5L5 19',
  plus: 'M5 12H19M12 5V19',
  minus: 'M5 12H19',
  help: 'M8 8A4 4 0 1 1 14 11Q12 12 12 15M12 19v.3',
  focus:
    'M12 2V6M12 18V22M2 12H6M18 12H22M20 12A8 8 0 1 0 4 12A8 8 0 1 0 20 12M13 12A1 1 0 1 0 11 12A1 1 0 1 0 13 12',
  photo: 'M2 4H22V20H2Z M2 17L8 10L13 16L17 12L22 17M18 8A1 1 0 1 0 16 8A1 1 0 1 0 18 8',
  ship: 'M2 14L12 11L22 14L19 20L12 22L5 20ZM6 12V6H18V12M10 6V2H14V6M12 11V22',
  case: 'M3 10V7Q3 4 6 4H18Q21 4 21 7V20H3ZM3 10H21M10 10V14H14V10M7 4V20M17 4V20',
  check: 'M4 12L10 18L21 6',
  pin: 'M12 2L21 12L12 22L3 12ZM12 9L15 12L12 15L9 12Z',
  arrow: 'M3 12H21L15 6M21 12L15 18',
  left: 'M16 5L8 12L16 19',
  right: 'M8 5L16 12L8 19',
}
export const icon = (which: string) =>
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[which]}"/></svg>`
// Small ink prints shared by the field notebook and the two lost photographs.
export function sketch(id: string) {
  const tree = (x: number, y: number, h: number) =>
    `<g transform="translate(${x} ${y}) scale(${h / 50})"><path d="M0 -50L-8 -31H-5L-13 -18H-8L-17 -5H17L8 -18H13L5 -31H8Z" fill="#47645a"/><path d="M0 0V-40M-8 -16L0 -10L10 -18M-4 -27L0 -22L6 -28" stroke="#a1a57a"/></g>`
  const tower = (x: number, y: number, s: number) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path fill="#f3e6c6" d="M-15 0L-9 -69H9L15 0ZM-8 -73V-87H8V-73Z"/><path fill="#a35839" d="M-13 -87L0 -97L13 -87ZM-11 -51H11L13 -35H-13Z"/><path d="M-14 -69H14V-77H-14ZM0 -22V-12M0 -65V-57M0 -82V-75M0 -96V-102" stroke-width="3"/></g>`
  const rocks = (x: number, y: number, s: number) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-35 0L-25 -60L-14 -72L-2 -64L0 -12L9 -43L19 -54L27 -47L36 0Z" fill="#53605b"/><path d="M-25 -59L-13 -55L-12 -10M-13 -55L-3 -63M11 -42L18 -37L26 -46M18 -37L23 -5" stroke="#c9b995"/></g>`
  const houses = [0, 1, 2]
    .map(
      (i) =>
        `<g transform="translate(${100 + i * 39} ${108 - (i % 2) * 8})"><path d="M0 0V-18L10 -30L20 -18V0ZM20 0H38V-18H20" fill="#f3e6c6"/><path d="M10 -30H28L38 -18H20Z" fill="#b35d42"/><path d="M9 0V-12M28 -6V-12" stroke-width="4"/></g>`,
    )
    .join('')
  const village = ['west', 'east', 'village', 'old'].includes(id)
  return `<svg viewBox="0 0 320 134" class="sketch" stroke="#354c46" stroke-linejoin="round" fill="none">
 <rect width="320" height="134" fill="#d3cdaf" stroke="none"/><circle cx="234" cy="35" r="22" stroke="none" fill="#f6e2af"/>
 <path d="M0 67L44 43L83 59L130 38L165 55L215 41L264 51L298 35L320 41V120H0" stroke="none" fill="#a3ab96"/>
 <path d="M0 72H320V134H0" fill="#91a49a"/>${Array.from({ length: 38 }, (_, i) => `<path stroke="#daceac" d="M${(i * 79) % 320} ${78 + ((i * 17) % 56)}h${6 + (i % 21)}"/>`).join('')}
 ${id === 'old' ? rocks(153, 70, 0.76) + tower(260, 70, 0.56) : ''}
 <path d="M-2 88L65 68L101 71L135 62L186 70L229 64L264 77L322 71V102L248 110L190 103L158 109L111 105L72 113L0 105Z" fill="#969e77"/>
 ${id === 'rock' || id === 'light' ? rocks(id === 'rock' ? 139 : 85, 93, 1.05) : ''}
 ${id === 'light' || id === 'ruin' ? tower(177, 93, 0.84) : ''}
 ${['pine', 'ruin', 'east', 'old'].includes(id) ? Array.from({ length: 12 }, (_, i) => tree(15 + i * 26, 88 + ((i * 13) % 21), 31 + ((i * 19) % 39))).join('') : ''}
 ${village ? houses : ''}
 <path d="M43 25l6 3 6 -4M59 18l5 3 7 -3M80 26l4 3 6 -2" stroke-width="1.7"/></svg>`
}
export const logo = `<svg viewBox="0 0 52 58" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M18 40L22 19H30L34 40M19 19H33M21 16V10H31V16ZM18 10L26 4L34 10M26 4V0M3 9L17 13L3 17M49 9L35 13L49 17M21 26L31 23M20 33L32 29M24 40V36H28V40M1 40Q7 35 13 40T25 40T37 40T51 40M4 47Q9 43 14 47T26 47T38 47T48 47M11 53Q15 50 20 53T32 53T42 53"/></svg>`
