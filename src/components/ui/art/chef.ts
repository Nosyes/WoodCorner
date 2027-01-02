/**
 * Anh Bếp, chép từ prototype/rungrinh.html (chuẩn hình vẽ).
 * Mã màu trong thư mục art/ là một phần của hình, không phải màu giao diện.
 */
export const INK = '#5A3E36';
const SKIN = '#FFD3B4';

/** Các phần có id (bd: thân, hd: đầu, fc: mặt) để cảnh Rung rinh cử động được. */
export const CHEF_BODY = `<g id="bd"><path d="M-22 320H22V360H-22Z" fill="#F2BE9C"/><path d="M-74 640-68 408Q-64 356-24 344 0 366 24 344 64 356 68 408L74 640Z" fill="#fff"/><path d="M-33 400-20 348M33 400 20 348" stroke="#E57C91" stroke-width="10"/><path d="M-40 396Q0 408 40 396L46 456Q70 474 72 640H-72Q-70 474-46 456Z" fill="#FF9CAE"/><path d="M-46 462Q0 476 46 462" fill="none" stroke="#E57C91" stroke-width="7"/><path d="M-30 506H30V536Q30 558 0 558T-30 536Z" fill="#FFC1CC"/><path d="M0 544Q-18 530-9 521 0 518 0 526 0 518 9 521 18 530 0 544Z" fill="#fff" stroke="none"/></g>
<g id="hd"><path d="M-68 284Q-84 196 0 190T68 284Q72 310 52 316H-52Q-72 310-68 284Z" fill="#6E4636"/><circle cx="-64" cy="282" r="13" fill="#FFD3B4"/><circle cx="64" cy="282" r="13" fill="#FFD3B4"/><path d="M-60 262Q-62 336 0 338T60 262Q58 214 0 214T-60 262Z" fill="#FFD9BC"/><g id="fc"></g><path d="M-66 272Q-78 182-6 180 8 166 24 174 20 180 18 184 76 194 66 272 56 260 52 242 40 246 30 232 14 250-8 236-18 254-36 246-48 262-52 248-62 258-66 272Z" fill="#7E5140"/><path d="M-38 206Q-20 194 4 196" fill="none" stroke="#B07F66" stroke-width="7"/></g>`;

const eye = (x: number, r: number) =>
  `<ellipse cx="${x}" cy="280" rx="${r * 0.82}" ry="${r}" fill="#43291F" stroke="none"/><circle cx="${x + 3}" cy="${280 - r * 0.38}" r="${r * 0.34}" fill="#fff" stroke="none"/><circle cx="${x - 4}" cy="${280 + r * 0.36}" r="${r * 0.17}" fill="#fff" stroke="none"/>`;
const line = (d: string, fill = 'none', width = 5) =>
  `<path d="${d}" fill="${fill}" stroke-width="${width}"/>`;
const CHEEKS =
  '<g fill="#FFAFB8" stroke="none"><ellipse cx="-40" cy="302" rx="10" ry="6"/><ellipse cx="40" cy="302" rx="10" ry="6"/></g>';
const brow = (y: number) => line(`M-36 ${y}Q-26 ${y - 7}-16 ${y}M16 ${y}Q26 ${y - 7} 36 ${y}`);

export const CHEF_FACES = {
  smile: eye(-26, 14) + eye(26, 14) + brow(256) + CHEEKS + line('M-11 306Q0 318 11 306'),
  grin:
    line('M-38 284Q-26 270-14 284M14 284Q26 270 38 284') +
    brow(254) +
    CHEEKS +
    line('M-16 302H16Q14 324 0 324T-16 302Z', '#D65C6C'),
  blink:
    line('M-38 281Q-26 290-14 281M14 281Q26 290 38 281') +
    brow(257) +
    CHEEKS +
    line('M-11 306Q0 318 11 306'),
  wow:
    eye(-26, 18) +
    eye(26, 18) +
    brow(246) +
    CHEEKS +
    line('M-11 313A11 12 0 1 0 11 313A11 12 0 1 0-11 313Z', '#D65C6C'),
  awkward:
    eye(-26, 11) +
    eye(26, 11) +
    line('M-38 260-16 254M16 254 38 260') +
    CHEEKS +
    line('M-14 312Q-7 304 0 311T14 309') +
    line('M52 224Q40 244 52 248T52 224Z', '#BFE2FF', 4),
};

interface ArmOptions {
  /** Giơ ngón cái. */
  thumb?: boolean;
  sleeve?: string;
}

/** Cánh tay từ vai (sx, sy) tới bàn tay (hx, hy), khuỷu gập về phía `dir`. */
export function arm(
  sx: number,
  sy: number,
  hx: number,
  hy: number,
  dir: 1 | -1,
  { thumb = false, sleeve = '#fff' }: ArmOptions = {},
): string {
  const d = Math.hypot(hx - sx, hy - sy) || 1;
  const o = Math.sqrt(Math.max(0, 72 * 72 - (d * d) / 4)) * dir * 1.25;
  const mx = (sx + hx) / 2 - ((hy - sy) / d) * o;
  const my = (sy + hy) / 2 + ((hx - sx) / d) * o;
  const whole = `M${sx} ${sy}Q${mx} ${my} ${hx} ${hy}`;
  const ex = sx * 0.2 + mx * 0.55 + hx * 0.25;
  const ey = sy * 0.2 + my * 0.55 + hy * 0.25;
  const upper = `M${sx} ${sy}Q${(sx + mx) / 2} ${(sy + my) / 2} ${ex} ${ey}`;
  const thumbUp = `<path d="M${hx} ${hy}V${hy - 27}" stroke="${INK}" stroke-width="19"/><path d="M${hx} ${hy}V${hy - 27}" stroke="${SKIN}" stroke-width="10"/>`;
  return `<g fill="none"><path d="${whole}" stroke="${INK}" stroke-width="33"/><path d="${whole}" stroke="${SKIN}" stroke-width="23"/><path d="${upper}" stroke="${INK}" stroke-width="41"/><path d="${upper}" stroke="${sleeve}" stroke-width="31"/></g>${thumb ? thumbUp : ''}<circle cx="${hx}" cy="${hy}" r="17" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>`;
}

/** Tay phải: vẫy (chào) hoặc gãi đầu (trống, lỗi). */
const RIGHT_HAND = { smile: [124, 300], grin: [124, 300], awkward: [68, 232] } as const;

export type ChefMood = keyof typeof RIGHT_HAND;
export const CHEF_VIEW_BOX = '-160 170 320 330';

export function chefMarkup(mood: ChefMood): string {
  const [hx, hy] = RIGHT_HAND[mood];
  const figure = CHEF_BODY.replace('<g id="fc"></g>', CHEF_FACES[mood]).replace(
    / id="[a-z]+"/g,
    '',
  );
  return `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${figure}${arm(-56, 382, -84, 470, 1)}${arm(56, 382, hx, hy, -1)}</g>`;
}
