import { useEffect, useRef, useState } from 'react';
import { DishArt } from '../../../components/ui/DishArt';
import { TierTag } from '../../../components/ui/Tag';
import { strings } from '../../../lib/strings';
import type { CardGroup } from '../cards';
import { burstConfetti } from '../confetti';
import type { Sound } from '../sound';
import { prefersCalm } from '../useCookingLoop';

const text = strings.gacha;
const RAYS = Array.from({ length: 14 }, (_, i) => (i * 360) / 14);

interface DishRevealProps {
  group: CardGroup;
  index: number;
  total: number;
  pityThreshold: number;
  sound: Sound;
  onNext: () => void;
}

/** Hiện một món: bóng trước, rồi rõ hình. Đổi `key` cho mỗi món. */
export function DishReveal({ group, index, total, pityThreshold, sound, onNext }: DishRevealProps) {
  const { tier, items, isPity } = group;
  const [full, setFull] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const confetti = useRef<HTMLCanvasElement>(null);
  const two = items.length > 1;

  useEffect(() => button.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    if (full) return;
    const wait = prefersCalm() ? 100 : tier === 'rainbow' ? 950 : 650;
    const timer = window.setTimeout(() => setFull(true), wait);
    return () => window.clearTimeout(timer);
  }, [full, tier]);

  useEffect(() => {
    if (!full) return;
    sound.chime(tier);
    if (confetti.current && !prefersCalm()) return burstConfetti(confetti.current, tier);
  }, [full, sound, tier]);

  const categories = items.map((item) =>
    item.category ? strings.categories[item.category] : text.ingredient,
  );
  const about = isPity ? text.pityLabel(pityThreshold) : [...new Set(categories)].join(', ');

  return (
    <button
      ref={button}
      type="button"
      data-tier={tier}
      aria-live="polite"
      onClick={() => (full ? onNext() : setFull(true))}
      className={`rr-reveal ${full ? 'rr-full' : ''}`}
    >
      <svg className="rr-rays" viewBox="-100 -100 200 200" aria-hidden="true">
        {RAYS.map((angle) => (
          <path
            key={angle}
            d="M0 0L-7-100H7Z"
            transform={`rotate(${angle})`}
            fill="currentColor"
            opacity=".13"
          />
        ))}
      </svg>
      <span className="rr-rainbow-ring" />
      <span className="rr-ring" />
      <span className="rr-dish" data-two={two}>
        {items.map((item) => (
          <span key={item.position} className="relative block flex-1">
            <DishArt name={item.name} category={item.category} className="rr-art" />
            <DishArt name={item.name} category={item.category} className="rr-shadow" />
          </span>
        ))}
      </span>
      <canvas ref={confetti} className="rr-confetti" aria-hidden="true" />
      {total > 1 && (
        <span className="absolute top-5 left-4 font-extrabold">{text.count(index + 1, total)}</span>
      )}
      <span className="rr-caption" aria-hidden={!full}>
        <span className="text-ink">
          <TierTag tier={tier} />
        </span>
        {two && <span className="ml-2 font-extrabold">{text.double}</span>}
        <span className="mt-1.5 block font-title text-[clamp(34px,8vw,56px)] leading-[1.05] font-extrabold">
          {items.map((item) => item.name).join(' + ')}
        </span>
        <span className="mt-1.5 block">
          {about} · {index + 1 < total ? text.tapNext : text.tapSummary}
        </span>
      </span>
      {/* HA-08: mỗi món loé một lần, và món sau phải chờ ít nhất một lần chạm để hiện đủ hình. */}
      <span className="rr-flash" />
    </button>
  );
}
