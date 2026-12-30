/**
 * Hình món ăn, chép từ prototype/rungrinh.html (chuẩn hình vẽ).
 * Mã màu trong thư mục art/ là một phần của hình, không phải màu giao diện.
 */
import type { DishCategory } from '../../../lib/catalog';
import { normalizeName } from '../../../lib/text';

const S = '#5A3E36';
const g = (s: string): string =>
  `<g stroke="${S}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
const face = (x: number, y: number): string =>
  `<g stroke="none"><circle cx="${x - 17}" cy="${y}" r="5.5" fill="${S}"/><circle cx="${x + 17}" cy="${y}" r="5.5" fill="${S}"/><circle cx="${x - 15}" cy="${y - 2}" r="2" fill="#fff"/><circle cx="${x + 19}" cy="${y - 2}" r="2" fill="#fff"/><ellipse cx="${x - 29}" cy="${y + 8}" rx="6" ry="4" fill="#FF9CAE"/><ellipse cx="${x + 29}" cy="${y + 8}" rx="6" ry="4" fill="#FF9CAE"/></g><path d="M${x - 6} ${y + 4}Q${x} ${y + 12} ${x + 6} ${y + 4}" fill="none" stroke-width="4"/>`;
const bowl = (liq: string, top: string, c = '#fff'): string =>
  g(
    `<ellipse cx="100" cy="98" rx="84" ry="30" fill="${liq}"/>${top}<path d="M16 98Q20 172 72 182H128Q180 172 184 98Q160 128 100 128T16 98Z" fill="${c}"/><path d="M24 128Q60 148 100 148T176 128" fill="none" stroke="#FF9CAE" stroke-width="6"/>${face(100, 160)}`,
  );
const plate = (top: string): string =>
  g(
    `<ellipse cx="100" cy="146" rx="90" ry="34" fill="#fff"/><ellipse cx="100" cy="142" rx="66" ry="22" fill="#FFF0E2" stroke="#F2C9B4" stroke-width="4"/>${top}`,
  );
const c = (x: number, y: number, r: number, f: string): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const p = (d: string, f = 'none', w = 5): string =>
  `<path d="${d}" fill="${f}" stroke-width="${w}"/>`;
const egg = (x: number, y: number): string =>
  `<ellipse cx="${x}" cy="${y}" rx="23" ry="15" fill="#fff"/><circle cx="${x}" cy="${y}" r="8" fill="#FFC23D" stroke="none"/>`;
const noodle = p(
  'M34 96Q60 78 84 98T134 96 166 98M40 106Q70 90 100 108T160 106',
  'none',
  6,
).replace(/stroke-width="6"/, 'stroke="#FFFDF5" stroke-width="9"');
const herb = (x: number, y: number): string =>
  p(
    `M${x} ${y}Q${x - 20} ${y - 8} ${x - 12} ${y - 24} ${x + 4} ${y - 20} ${x} ${y} ${x + 4} ${y - 22} ${x + 20} ${y - 18} ${x + 18} ${y - 2} ${x} ${y}Z`,
    '#8CCBA0',
    4,
  );
type Art = [name: string, art: string, label?: string];
const D: Record<'blue' | 'purple' | 'gold' | 'rainbow', Art[]> = {
  blue: [
    [
      'Cà rốt',
      g(
        p(
          'M100 60Q80 20 60 26 70 50 100 60 96 14 116 10 120 40 100 60 120 26 146 34 134 56 100 60Z',
          '#8CCBA0',
        ) +
          p('M62 74Q60 54 100 54T138 74Q132 150 100 190 68 150 62 74Z', '#FF9A5A') +
          p('M70 98H86M116 126H128') +
          face(100, 92),
      ),
    ],
    [
      'Trứng gà',
      g(p('M100 22Q152 60 152 122A52 56 0 0 1 48 122Q48 60 100 22Z', '#FFE3C8') + face(100, 118)),
    ],
    [
      'Cà chua',
      g(
        c(100, 112, 66, '#FF7F73') +
          p('M100 54 74 40 82 60 60 70 92 70 100 88 108 70 140 70 118 60 126 40Z', '#8CCBA0') +
          face(100, 120),
      ),
    ],
    [
      'Nấm rơm',
      g(
        p('M78 104H122L130 170Q130 184 100 184T70 170Z', '#FFF3E2') +
          p('M26 110Q30 34 100 34T174 110Q174 122 100 122T26 110Z', '#D9A07A') +
          c(70, 78, 9, '#F2CDB0') +
          c(120, 66, 12, '#F2CDB0') +
          face(100, 146),
      ),
    ],
  ],
  purple: [
    [
      'Chè ba màu',
      g(
        p('M50 50H150L138 176Q136 186 100 186T62 176Z', '#fff') +
          `<g stroke="none"><path d="M55 92H145L141 122H59Z" fill="#FFE08A"/><path d="M59 122H141L137 150H62Z" fill="#8CCBA0"/><path d="M62 150H137L135 172Q134 182 100 182T65 172Z" fill="#E0788A"/></g>` +
          p('M50 50H150L138 176Q136 186 100 186T62 176Z') +
          p('M46 52Q60 18 100 22T154 52Q100 70 46 52Z', '#F4F8FF') +
          p('M120 24 144 4') +
          face(100, 136),
      ),
      'Tráng miệng',
    ],
    [
      'Bánh flan',
      plate(
        g(
          p('M56 78 40 138Q60 156 100 156T160 138L144 78Z', '#FFD98A') +
            p(
              'M56 78Q100 56 144 78L147 92Q134 112 126 96 112 122 100 98 84 120 76 96 62 110 53 90Z',
              '#B5643C',
            ) +
            face(100, 126),
        ),
      ),
      'Tráng miệng',
    ],
    [
      'Bắp xào',
      plate(
        g(
          p('M34 138Q44 84 100 80T166 138Q140 158 100 158T34 138Z', '#FFE08A') +
            c(70, 112, 8, '#FFC23D') +
            c(130, 108, 8, '#FFC23D') +
            c(100, 96, 8, '#FFC23D') +
            c(52, 134, 7, '#FF9A8A') +
            c(148, 132, 7, '#8CCBA0') +
            c(90, 78, 6, '#8CCBA0') +
            face(100, 128),
        ),
      ),
      'Ăn vặt',
    ],
  ],
  gold: [
    [
      'Canh chua cá lóc',
      bowl(
        '#FFB98A',
        p('M48 92Q74 62 106 88L128 76 124 102 106 96Q74 118 48 92Z', '#9FB8C8') +
          c(64, 90, 3, S) +
          c(146, 100, 13, '#FF7F73') +
          herb(98, 82),
      ),
      'Canh',
    ],
    [
      'Thịt kho trứng',
      bowl(
        '#C9834E',
        `<rect x="38" y="72" width="38" height="30" rx="7" fill="#A65636"/><path d="M38 84H76" stroke="#FFD9C2"/>` +
          egg(104, 90) +
          `<rect x="126" y="76" width="36" height="28" rx="7" fill="#A65636"/><path d="M126 88H162" stroke="#FFD9C2"/>`,
        '#E9B08E',
      ),
      'Món mặn',
    ],
    [
      'Rau muống xào tỏi',
      plate(
        g(
          p(
            'M32 138Q30 96 64 92 70 62 102 76 136 58 142 94 172 102 166 138 140 158 100 158T32 138Z',
            '#7CC492',
          ) +
            p('M56 112Q66 92 84 94M112 92Q134 88 140 108') +
            c(70, 98, 6, '#FFF3D6') +
            c(124, 78, 6, '#FFF3D6') +
            face(100, 126),
        ),
      ),
      'Rau',
    ],
    [
      'Bánh mì ốp la',
      plate(
        g(
          p('M26 112Q30 74 74 76H130Q172 76 174 112 172 142 130 142H70Q28 142 26 112Z', '#E9A866') +
            p('M66 84 76 98M96 82 106 96M126 82 136 96') +
            egg(150, 146).replaceAll('rx="23" ry="15"', 'rx="30" ry="18"') +
            face(90, 118),
        ),
      ),
      'Món sáng',
    ],
  ],
  rainbow: [
    [
      'Phở bò',
      bowl(
        '#F2C98F',
        noodle +
          p('M42 92Q54 72 78 82 74 98 42 92ZM116 80Q144 66 156 88 136 102 116 80Z', '#C96F62') +
          herb(100, 86) +
          c(88, 104, 5, '#FF7F73'),
        '#DDF0FF',
      ),
      'Special',
    ],
    [
      'Cơm tấm',
      plate(
        g(
          p('M40 134Q42 70 92 68T146 134Q120 152 92 152T40 134Z', '#FFFDF5') +
            p('M120 92Q160 70 176 104 180 134 150 144 122 138 120 92Z', '#B5643C') +
            p('M134 100 160 130M150 94 168 118', 'none', 4) +
            egg(66, 78) +
            c(36, 136, 9, '#8CCBA0') +
            c(50, 146, 9, '#8CCBA0') +
            face(88, 116),
        ),
      ),
      'Special',
    ],
    [
      'Hủ tiếu',
      bowl(
        '#FFDFA6',
        noodle +
          p('M50 78Q78 62 78 92 62 92 60 100 40 98 50 78Z', '#FF9A8A') +
          egg(116, 86) +
          herb(150, 96),
        '#FFE3E7',
      ),
      'Special',
    ],
  ],
};

const NAMED = new Map(
  Object.values(D)
    .flat()
    .map(([name, art]) => [normalizeName(name), art]),
);

const bigBowl = bowl('#F2C98F', noodle + herb(100, 90), '#DDF0FF');
const soup = bowl('#FFB98A', c(64, 92, 9, '#FF7F73') + herb(98, 90) + c(146, 98, 11, '#8CCBA0'));
const meat = plate(
  g(
    p('M34 126Q36 82 92 82T166 118Q168 150 118 152T34 126Z', '#B5643C') +
      p('M62 100 82 88M92 104 116 90M126 110 148 100', 'none', 4) +
      face(96, 126),
  ),
);
const smallPlate = plate(
  g(
    c(70, 118, 26, '#FFD98A') +
      c(130, 118, 26, '#FFB98A') +
      c(100, 104, 30, '#FFE08A') +
      face(100, 106),
  ),
);

const named = (name: string): string => NAMED.get(normalizeName(name)) ?? '';
const BY_CATEGORY: Record<DishCategory, string> = {
  special: bigBowl,
  canh: soup,
  mon_man: meat,
  rau: named('Rau muống xào tỏi'),
  mon_sang: named('Bánh mì ốp la'),
  mon_phu: smallPlate,
  an_vat: smallPlate,
  trang_mieng: named('Chè ba màu'),
};

/** Món trùng tên với món mẫu thì dùng hình riêng, còn lại theo category. */
export function dishMarkup(name: string, category: DishCategory | null): string {
  return NAMED.get(normalizeName(name)) ?? (category ? BY_CATEGORY[category] : named('Cà rốt'));
}
