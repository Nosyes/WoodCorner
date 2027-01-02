/** Giọt, sao và pháo giấy khi món hiện ra, chép từ prototype/rungrinh.html. */
import type { Tier } from '../../lib/catalog';
import { TIER_COLORS } from './art/tierColors';
import { pick } from './drawPot';

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  r: number;
  angle: number;
  spin: number;
  life: number;
  color: string;
}

const COUNT: Record<Tier, number> = { blue: 14, purple: 36, gold: 54, rainbow: 150 };
const SPEED: Record<Tier, number> = { blue: 160, purple: 340, gold: 460, rainbow: 760 };

function createBit(tier: Tier, x: number, y: number): Bit {
  const rainbow = tier === 'rainbow';
  const angle = Math.random() * Math.PI * 2;
  const speed = 120 + Math.random() * SPEED[tier];
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - (rainbow ? 260 : 60),
    // Đốm sáng tím bay lên, còn lại rơi xuống.
    gravity: tier === 'purple' ? -40 : 300,
    r: rainbow ? 5 + Math.random() * 5 : 4 + Math.random() * 9,
    angle,
    spin: (Math.random() - 0.5) * 9,
    life: 1 + Math.random() * (rainbow ? 2.2 : 0.9),
    color: pick([...TIER_COLORS[tier], '#fff'], '#fff'),
  };
}

function shape(c: CanvasRenderingContext2D, tier: Tier, bit: Bit) {
  c.beginPath();
  if (tier === 'gold') {
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? bit.r * 0.45 : bit.r;
      c.lineTo(Math.sin((i * Math.PI) / 5) * r, -Math.cos((i * Math.PI) / 5) * r);
    }
  } else if (tier === 'rainbow') {
    c.scale(1, Math.cos(bit.angle * 2));
    c.rect(-bit.r / 2, -bit.r, bit.r, bit.r * 2);
  } else {
    c.arc(0, 0, bit.r, 0, Math.PI * 2);
  }
  c.fill();
}

/** Bung một lần từ chỗ món ăn. Trả về hàm dừng. */
export function burstConfetti(canvas: HTMLCanvasElement, tier: Tier): () => void {
  const c = canvas.getContext('2d');
  if (!c) return () => undefined;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const { clientWidth: width, clientHeight: height } = canvas;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  let bits = Array.from({ length: COUNT[tier] }, () => createBit(tier, width / 2, height * 0.44));
  let last = performance.now();
  let raf = requestAnimationFrame(frame);

  function frame(now: number) {
    if (!c) return;
    const dt = Math.min(0.04, Math.max(0, (now - last) / 1000));
    last = now;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, width, height);
    bits = bits.filter((bit) => (bit.life -= dt) > 0);
    for (const bit of bits) {
      bit.vy += bit.gravity * dt;
      bit.vx *= 0.985;
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      bit.angle += bit.spin * dt;
      c.save();
      c.globalAlpha = Math.min(1, bit.life * 2);
      c.fillStyle = bit.color;
      c.translate(bit.x, bit.y);
      c.rotate(bit.angle);
      shape(c, tier, bit);
      c.restore();
    }
    if (bits.length > 0) raf = requestAnimationFrame(frame);
  }
  return () => cancelAnimationFrame(raf);
}
