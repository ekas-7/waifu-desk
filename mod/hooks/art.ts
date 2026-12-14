import type { Mood } from '../types'

const INK = '#4a2b3a'
const SKIN = '#ffe3d1'
const HAIR = '#f5893d'
const HAIR_DARK = '#d9662a'

const eye = (x: number) => `<g>
<ellipse cx="${x}" cy="118" rx="11" ry="15" fill="${INK}"/>
<ellipse cx="${x}" cy="123" rx="8" ry="9" fill="#b4552d"/>
<circle cx="${x + 4}" cy="111" r="4.5" fill="#fff"/><circle cx="${x - 4}" cy="126" r="2" fill="#fff"/>
<ellipse cx="${x}" cy="118" rx="12" ry="16" fill="${SKIN}" opacity="0">
<animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.95;0.97;1" dur="4.5s" repeatCount="indefinite"/></ellipse></g>`

const line = (d: string, w = 4) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`

const EYES: Record<Mood, string> = {
  idle: eye(92) + eye(148),
  thinking: `<g transform="translate(3,-4)">${eye(92)}${eye(148)}</g>`,
  working: eye(92) + eye(148) + line('M78 96 L104 101') + line('M162 96 L136 101'),
  happy: line('M80 121 Q92 105 104 121', 5) + line('M136 121 Q148 105 160 121', 5),
  patted: line('M82 108 L102 118 L82 128', 5) + line('M158 108 L138 118 L158 128', 5),
  worried: eye(92) + eye(148) + line('M78 101 L102 93') + line('M162 101 L138 93'),
  sleepy: line('M80 118 Q92 126 104 118') + line('M136 118 Q148 126 160 118'),
}

const MOUTH: Record<Mood, string> = {
  idle: line('M110 142 Q120 151 130 142', 3),
  thinking: line('M113 146 L127 143', 3),
  working: line('M110 143 Q115 149 120 143 Q125 149 130 143', 3),
  happy: `<path d="M106 139 Q120 165 134 139 Z" fill="#c2435a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  patted: `<path d="M110 141 Q120 158 130 141 Z" fill="#c2435a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  worried: line('M109 149 Q120 138 131 149', 3),
  sleepy: `<ellipse cx="120" cy="146" rx="5" ry="6" fill="#c2435a" stroke="${INK}" stroke-width="2"/>`,
}

const star = (x: number, y: number, s: number, begin: string) =>
  `<g transform="translate(${x},${y}) scale(${s})"><path d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z" fill="#ffc83d">
<animate attributeName="opacity" values="1;0.2;1" dur="1.2s" begin="${begin}" repeatCount="indefinite"/></path></g>`

const word = (x: number, y: number, size: number, text: string) =>
  `<text x="${x}" y="${y}" font-family="sans-serif" font-weight="bold" font-size="${size}" fill="#e0752f">${text}</text>`

const EXTRA: Record<Mood, string> = {
  idle: '',
  thinking: [0, 1, 2]
    .map(i => `<circle cx="${196 + i * 13}" cy="${54 - i * 12}" r="${4 + i * 2}" fill="#e0752f">
<animate attributeName="opacity" values="0.2;1;0.2" dur="1.2s" begin="${i * 0.3}s" repeatCount="indefinite"/></circle>`)
    .join(''),
  working: `<g><rect x="68" y="208" width="104" height="38" rx="6" fill="#6d6a78" stroke="${INK}" stroke-width="3"/>
<circle cx="120" cy="227" r="7" fill="#ffb25c"/><rect x="56" y="244" width="128" height="8" rx="4" fill="#4f4c59"/>
<circle cx="70" cy="240" r="10" fill="${SKIN}" stroke="${INK}" stroke-width="3"><animate attributeName="cy" values="240;233;240" dur="0.3s" repeatCount="indefinite"/></circle>
<circle cx="170" cy="240" r="10" fill="${SKIN}" stroke="${INK}" stroke-width="3"><animate attributeName="cy" values="233;240;233" dur="0.3s" repeatCount="indefinite"/></circle></g>`,
  happy: star(30, 60, 1.2, '0s') + star(212, 90, 0.9, '0.4s') + star(206, 34, 0.7, '0.8s'),
  patted: word(196, 60, 30, '♥') + word(26, 86, 22, '♥'),
  worried: `<path d="M190 82 Q202 100 190 106 Q178 100 190 82Z" fill="#8fd0f5" stroke="${INK}" stroke-width="2"/>`,
  sleepy: word(182, 66, 20, 'z') + word(198, 46, 26, 'z') + word(216, 24, 32, 'Z'),
}

/** The whole picture for a mood: an original chibi with a tangerine bob. */
export const draw = (mood: Mood) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 260" width="240" height="260">
<g><animateTransform attributeName="transform" type="translate" values="0 0;0 3;0 0" dur="${mood === 'sleepy' ? 5 : 3}s" repeatCount="indefinite"/>
<path d="M44 120 C40 46 80 26 120 26 C160 26 200 46 196 120 C198 160 206 176 190 190 C176 196 166 180 164 170 L76 170 C74 180 64 196 50 190 C34 176 42 160 44 120Z" fill="${HAIR_DARK}" stroke="${INK}" stroke-width="3"/>
<path d="M66 260 C68 206 90 180 120 180 C150 180 172 206 174 260Z" fill="#fff4e6" stroke="${INK}" stroke-width="3"/>
<path d="M96 184 L120 208 L144 184" fill="none" stroke="#e0752f" stroke-width="7" stroke-linecap="round"/>
<path d="M110 205 L106 228 M130 205 L134 228" stroke="#e0752f" stroke-width="3" stroke-linecap="round"/>
<rect x="110" y="160" width="20" height="26" fill="${SKIN}"/>
<path d="M62 100 C62 60 90 48 120 48 C150 48 178 60 178 100 C180 146 154 172 120 172 C86 172 60 146 62 100Z" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
<ellipse cx="80" cy="139" rx="11" ry="6" fill="#ff8f9c" opacity="0.6"/><ellipse cx="160" cy="139" rx="11" ry="6" fill="#ff8f9c" opacity="0.6"/>
${EYES[mood]}${MOUTH[mood]}
<path d="M56 112 C48 52 84 34 120 34 C160 34 194 54 184 112 C176 100 170 90 168 78 C164 92 156 98 146 100 C152 90 152 82 150 74 C138 92 116 100 96 100 C104 92 108 84 108 76 C96 92 84 98 74 98 C66 104 60 108 56 112Z" fill="${HAIR}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M118 36 C112 14 132 6 144 14 C132 14 126 22 130 36" fill="${HAIR}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M84 58 Q104 46 128 48" fill="none" stroke="#ffc08a" stroke-width="6" stroke-linecap="round"/>
<g transform="translate(166,66) rotate(25)"><path d="M0 0 C6 -14 24 -14 30 0 C24 14 6 14 0 0Z" fill="#6cbf6a" stroke="${INK}" stroke-width="2.5"/><path d="M3 0 L25 0" stroke="#3f8a45" stroke-width="2"/></g>
</g>${EXTRA[mood]}</svg>`
