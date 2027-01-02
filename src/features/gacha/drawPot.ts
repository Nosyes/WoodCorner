/** Vẽ nước sôi, giọt bắn và khói bằng Canvas 2D, chép từ prototype/rungrinh.html. */
import type { Tier } from '../../lib/catalog';
import { TIER_COLORS } from './art/tierColors';
import { tierRank } from './cards';

const MAX_DROPLETS = 150; // HA-10
const TURN = Math.PI * 2;
/** Tâm miệng nồi theo toạ độ cảnh 1600 x 660. */
const POT_X = 860;
/** Các dòng nước tràn qua miệng nồi: [x, độ dài]. */
const DRIPS = [
  [784, 46],
  [812, 30],
  [846, 62],
  [884, 38],
  [922, 70],
  [944, 34],
] as const;

export const pick = <T>(items: readonly T[], fallback: T): T =>
  items[Math.floor(Math.random() * items.length)] ?? fallback;
export const ease = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));

export interface View {
  width: number;
  height: number;
  dpr: number;
  /** Tỉ lệ và gốc của hệ toạ độ cảnh trên canvas. */
  scale: number;
  originX: number;
  originY: number;
}

interface Droplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
}
interface Smoke {
  x: number;
  y: number;
  r: number;
  alpha: number;
  vx: number;
}
/** Giọt bắn lên màn hình khi có cầu vồng, theo toạ độ màn hình. */
interface ScreenDrop {
  x: number;
  y: number;
  r: number;
  speed: number;
  color: string;
}

export interface PotState {
  tier: Tier;
  phase: 'cooking' | 'boiling' | 'calm';
  /** Giây từ đầu bước hiện tại. */
  elapsed: number;
  /** 0..1: bọt trào và lửa. */
  foam: number;
  heat: number;
}

export function createPotPainter(canvas: HTMLCanvasElement, calm: boolean) {
  const context = canvas.getContext('2d');
  let droplets: Droplet[] = [];
  let smoke: Smoke[] = [];
  let screenDrops: ScreenDrop[] = [];

  const colorsOf = (tier: Tier) => TIER_COLORS[tier];
  const colorAt = (colors: readonly string[], index: number) =>
    colors[index % colors.length] ?? '#fff';

  function ball(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, Math.max(0, r), 0, TURN);
    c.fill();
  }

  function rainbowColumn(c: CanvasRenderingContext2D, time: number, elapsed: number) {
    const colors = colorsOf('rainbow');
    const height = 470 * ease((elapsed - 0.15) / 0.35) + 20;
    const width = elapsed > 2.1 ? 112 : 150;
    const sway = (y: number, s: number) =>
      Math.sin(y * 0.022 - time * 13 + s * 0.3) * (5 + y * 0.04);
    for (let s = 0; s < 6; s++) {
      const left = POT_X - width / 2 + (s * width) / 6;
      const edge = (y: number, offset: number, spread: number) =>
        c.lineTo(left + offset + sway(y, s) + (y / height) * spread * 14, 482 - y);
      c.fillStyle = colorAt(colors, s);
      c.beginPath();
      c.moveTo(left, 482);
      for (let y = 0; y <= height; y += 20) edge(y, 0, s - 2.5);
      for (let y = height; y >= 0; y -= 20) edge(y, width / 6 + 1, s - 1.5);
      c.fill();
    }
    for (let s = 0; s < 9; s++) {
      const x = POT_X + (s - 4) * 26 + Math.sin(time * 9 + s) * 8;
      ball(c, x, 482 - height + Math.sin(time * 11 + s * 2) * 12, 22, colorAt(colors, s));
    }
  }

  function foamOver(c: CanvasRenderingContext2D, time: number, { tier, elapsed, foam }: PotState) {
    const colors = colorsOf(tier);
    const rank = tierRank(tier);
    const rainbow = tier === 'rainbow';
    if (rainbow && !calm) rainbowColumn(c, time, elapsed);
    for (const [k, [x, length]] of DRIPS.slice(0, 3 + rank).entries()) {
      const y = 490 + length * foam * (0.7 + rank * 0.15) * Math.min(1, elapsed * 2.2);
      const color = colorAt(colors, rainbow ? k : 0);
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(x - 9, 478, 18, y - 478, 9);
      c.fill();
      ball(c, x, y, 11, color);
      ball(c, x - 3, y - 2, 3, '#ffffffbb');
    }
    for (let k = 0; k < 11; k++) {
      const r = (13 + rank * 3 + 6 * Math.sin(time * 10 + k * 1.9)) * foam;
      const y = 479 - Math.sin((k / 10) * Math.PI) * (8 + rank * 5) * foam;
      ball(c, 776 + k * 16.8, y, r, colorAt(colors, k));
    }
    for (let k = 0; k < 6; k++) {
      const x = 790 + k * 27 + 4 * Math.sin(time * 7 + k);
      ball(c, x, 470 - (6 + rank * 4) * foam, 5 * foam, '#ffffffcc');
    }
    if (rank > 1) {
      c.globalAlpha = 0.9;
      for (const [k, [x, y, r]] of (
        [
          [770, 618, 40],
          [960, 620, 52],
          [860, 624, 70],
        ] as const
      ).entries()) {
        c.fillStyle = colorAt(colors, k * 2);
        c.beginPath();
        c.ellipse(x, y, r * foam * Math.min(1, elapsed * 2), 8, 0, 0, TURN);
        c.fill();
      }
      c.globalAlpha = 1;
    }
  }

  return {
    /** Nước bắn lên khỏi nồi, càng cao khi bậc càng cao. */
    burst(tier: Tier, count: number) {
      const rank = tierRank(tier);
      const up = [430, 620, 820, 1080][rank] ?? 430;
      const side = [80, 150, 260, 380][rank] ?? 80;
      for (let n = 0; n < count && droplets.length < MAX_DROPLETS; n++) {
        droplets.push({
          x: POT_X + (Math.random() - 0.5) * 130,
          y: 470,
          vx: (Math.random() - 0.5) * 2 * side,
          vy: -up * (0.45 + Math.random() * 0.6),
          r: 5 + Math.random() * (6 + rank * 2),
          color: pick(colorsOf(tier), '#fff'),
        });
      }
    },
    /** Nồi trào lần hai: bỏ bớt giọt cũ cho đủ chỗ. */
    thin: () => {
      droplets = droplets.slice(-40);
    },
    /** Một nguyên liệu rơi tõm vào nồi. */
    plop() {
      for (let n = 0; n < 5; n++) {
        droplets.push({
          x: POT_X + (Math.random() - 0.5) * 80,
          y: 470,
          vx: (Math.random() - 0.5) * 160,
          vy: -200 - Math.random() * 130,
          r: 5,
          color: '#DDF1F8',
        });
      }
    },
    /** Khói sau tên lửa Anh Chổi. */
    puff(x: number, y: number, size: number) {
      smoke.push({
        x: x + (Math.random() - 0.5) * 70 * size,
        y: y + (380 + Math.random() * 80) * size,
        r: (10 + Math.random() * 12) * size,
        alpha: 1,
        vx: (Math.random() - 0.5) * 90,
      });
    },
    draw(view: View, time: number, dt: number, state: PotState) {
      const c = context;
      if (!c) return;
      const { dpr, scale } = view;
      const { tier, phase, foam, heat, elapsed } = state;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, view.width, view.height);
      c.setTransform(dpr * scale, 0, 0, dpr * scale, view.originX * dpr, view.originY * dpr);

      if (!calm) {
        for (let k = 0; k < 4; k++) {
          const u = (time * 0.35 + k * 0.25) % 1;
          c.globalAlpha = (1 - u) * 0.5 * (1 - foam);
          const x = 820 + k * 27 + Math.sin(time * 2 + k * 2) * 10;
          ball(c, x, 455 - u * 120, 10 + u * 20, '#fff');
        }
        c.globalAlpha = 1;
      }
      if (phase === 'cooking') {
        for (let k = 0; k < 9; k++) {
          const u = calm ? 0.5 : (time * (1 + heat) + k * 0.37) % 1;
          const rise = Math.sin(u * Math.PI);
          const y = 482 - rise * (6 + heat * 18);
          ball(c, 796 + k * 16, y, (3 + heat * 8) * rise + 0.1, k % 2 ? '#E9F7FB' : '#B9DDEA');
        }
      }
      if (foam > 0) foamOver(c, time, state);

      smoke = smoke.filter((puff) => puff.alpha > 0);
      for (const puff of smoke) {
        puff.alpha -= dt * 1.5;
        puff.r += dt * 46;
        puff.x += puff.vx * dt;
        puff.y += 40 * dt;
        c.globalAlpha = Math.max(0, puff.alpha) * 0.85;
        ball(c, puff.x, puff.y, puff.r, puff.alpha > 0.75 ? '#FFE3B8' : '#fff');
      }
      c.globalAlpha = 1;

      droplets = droplets.filter((drop) => drop.y < 650);
      for (const drop of droplets) {
        drop.vy += 1500 * dt;
        drop.x += drop.vx * dt;
        drop.y += drop.vy * dt;
        const stretch = Math.min(2, 1 + Math.hypot(drop.vx, drop.vy) / 900);
        c.save();
        c.translate(drop.x, drop.y);
        c.rotate(Math.atan2(drop.vy, drop.vx));
        c.fillStyle = drop.color;
        c.beginPath();
        c.ellipse(0, 0, drop.r * stretch, drop.r / Math.sqrt(stretch), 0, 0, TURN);
        c.fill();
        ball(c, drop.r * 0.2, -drop.r * 0.3, drop.r * 0.25, '#ffffffcc');
        c.restore();
      }

      if (phase !== 'boiling') screenDrops = [];
      else if (
        tier === 'rainbow' &&
        elapsed > 0.45 &&
        !calm &&
        screenDrops.length < 14 &&
        Math.random() < 0.35
      ) {
        screenDrops.push({
          x: Math.random() * view.width,
          y: Math.random() * view.height * 0.7,
          r: 10 + Math.random() * 24,
          speed: 6 + Math.random() * 50,
          color: pick(colorsOf(tier), '#fff'),
        });
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const drop of screenDrops) {
        drop.y += drop.speed * dt;
        c.globalAlpha = 0.72;
        ball(c, drop.x, drop.y, drop.r, drop.color);
        c.globalAlpha = 0.9;
        ball(c, drop.x - drop.r * 0.3, drop.y - drop.r * 0.35, drop.r * 0.22, '#fff');
      }
      c.globalAlpha = 1;
    },
  };
}

export type PotPainter = ReturnType<typeof createPotPainter>;
