import { useEffect, useEffectEvent, type RefObject } from 'react';
import { arm, CHEF_FACES, INK } from '../../components/ui/art/chef';
import type { Tier } from '../../lib/catalog';
import { SCENE_VIEW_BOX } from './art/kitchen';
import { TIER_COLORS } from './art/tierColors';
import { boilTiming, tierRank } from './cards';
import { createPotPainter, ease } from './drawPot';
import type { Sound } from './sound';

export type Phase = 'idle' | 'toss' | 'simmer' | 'boil' | 'reveal' | 'summary' | 'failed';

/** Trạng thái vòng lặp đọc ở mỗi khung hình, không qua state của React. */
export interface LiveShow {
  phase: Phase;
  /** Giây, theo đồng hồ `clock()`. */
  startedAt: number;
  /** Server đã trả kết quả chưa (HA-01). */
  ready: boolean;
  top: Tier;
  double: boolean;
}

export const clock = (): number => performance.now() / 1000;
export const prefersCalm = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const TOSS_SECONDS = 0.82;
const SIMMER_SECONDS = 1.2;
const CHEF_X = 725;
const SCENE = { width: 1600, height: 660 };

interface Pose {
  /** Tay trái, tay phải. */
  lx: number;
  ly: number;
  rx: number;
  ry: number;
  /** Độ nghiêng của đầu và độ nhảy lên. */
  tilt: number;
  jump: number;
}

/** Vẽ cảnh bếp theo prototype/rungrinh.html. Trả về hàm dừng. */
function runCookingLoop(
  stage: HTMLElement,
  live: RefObject<LiveShow>,
  sound: Sound,
  onPhaseEnd: () => void,
): () => void {
  const find = <T extends Element>(selector: string): T => {
    const element = stage.querySelector<T>(selector);
    if (!element) throw new Error(`Missing ${selector}`);
    return element;
  };
  const canvas = find<HTMLCanvasElement>('canvas');
  const scene = find<SVGElement>('[data-layer=scene]');
  const over = find<SVGElement>('[data-layer=friends]');
  const dim = find<HTMLElement>('[data-layer=dim]');
  const doubleText = find<HTMLElement>('[data-layer=double]');
  const chef = find<SVGElement>('#chef');
  const head = find<SVGElement>('#hd');
  const body = find<SVGElement>('#bd');
  const faceSlot = find<SVGElement>('#fc');
  const arms = find<SVGElement>('#arms');
  const ladle = find<SVGElement>('#ladle');
  const pot = find<SVGElement>('#pot');
  const water = find<SVGElement>('#water');
  const flame = find<SVGElement>('#flame');
  const tossItems = [...find('#toss').children];
  const goldGuy = find<SVGElement>('#guy1');
  const rainbowGuys = [...find('#guys').children];
  const allGuys = [goldGuy, ...rainbowGuys];

  const calm = prefersCalm();
  const painter = createPotPainter(canvas, calm);
  const pose: Pose = { lx: -84, ly: 470, rx: 120, ry: 400, tilt: 0, jump: 0 };
  let view = { width: 0, height: 0, dpr: 1, scale: 1, originX: 0, originY: 0 };
  let pan = 0;
  let last = clock();
  let face = '';
  let tossed = 0;
  let popped = 0;
  let lastStep = 0;
  let boiledTwice = false;
  let flew = false;
  let raf = 0;

  const placeOriginX = () => (view.width - SCENE.width * view.scale) / 2 - pan * view.scale;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { clientWidth: width, clientHeight: height } = stage;
    const scale = Math.max(width / SCENE.width, height / SCENE.height);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    view = { width, height, dpr, scale, originX: 0, originY: height - SCENE.height * scale };
    view.originX = placeOriginX();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  resize();

  const show = (element: Element, visible: boolean) =>
    element.setAttribute('visibility', visible ? 'visible' : 'hidden');

  /**
   * Đặt một Anh Chổi, (x, y) là tâm đầu. `lift` là giây kể từ lúc cất cánh,
   * âm là đang lấy đà; null là không bay.
   */
  function putGuy(
    guy: Element,
    x: number,
    y: number,
    rotation: number,
    size: number,
    lift: number | null,
    time: number,
  ) {
    let rise = 0;
    let stretch = 1;
    let left = x;
    let angle = rotation;
    const flying = lift !== null && lift > 0;
    if (lift !== null && lift > -0.28 && lift <= 0) {
      stretch = 0.9;
      left += Math.sin(time * 70) * 4;
    }
    if (flying) {
      rise = -(1500 * lift * lift + 260 * lift) * Math.max(0.8, size);
      stretch = 1.08;
      left += Math.sin(time * 40) * 3;
      angle *= Math.max(0, 1 - lift * 6);
    }
    show(guy, rise >= -1500);
    guy.setAttribute(
      'transform',
      `translate(${left} ${y + rise}) rotate(${angle}) scale(${size} ${size * stretch}) translate(0 -270)`,
    );
    const fire = guy.querySelector('.fire');
    if (fire) {
      const flicker = 0.8 + 0.3 * Math.sin(time * 45);
      show(fire, flying && rise >= -1500);
      fire.setAttribute('transform', `translate(0 ${612 * (1 - flicker)}) scale(1 ${flicker})`);
    }
    if (flying && rise > -1300) {
      painter.puff(left, y + rise, size);
      painter.puff(left, y + rise, size);
    }
  }

  function drawFriends(time: number, elapsed: number, { phase, top, double }: LiveShow) {
    for (const guy of allGuys) {
      show(guy, false);
      const fire = guy.querySelector('.fire');
      if (fire) show(fire, false);
    }
    let wantedPan = 0;
    if (phase === 'boil' && tierRank(top) > 1) {
      const leftEdge = -view.originX / view.scale;
      const rightEdge = (view.width - view.originX) / view.scale;
      const { secondBoilAt } = boilTiming(top, double);
      const flies = double && !calm;
      const lift = (k: number) => (flies ? elapsed - secondBoilAt - 0.3 - k * 0.09 : null);
      if (top === 'gold') {
        // Anh Chổi chạy từ bên phải vào, khung hình dời theo cho đủ chỗ.
        wantedPan = Math.min(140, Math.max(0, 1178 - (rightEdge - pan)));
        const entered = calm ? 1 : ease((elapsed - 0.15) / 0.65);
        const running = entered > 0 && entered < 1;
        const bounce = calm
          ? 0
          : running
            ? Math.abs(Math.sin(elapsed * 16)) * 22
            : Math.abs(Math.sin(elapsed * 9)) * 9;
        const tilt = calm ? 0 : running ? -9 : 3 * Math.sin(elapsed * 8);
        if (entered > 0) {
          putGuy(goldGuy, 1065 + 420 * (1 - entered), 270 - bounce, tilt, 1, lift(0), time);
        }
        if (running && elapsed - lastStep > 0.13) {
          lastStep = elapsed;
          sound.step();
        }
      } else {
        // Lần lượt ló ra từ trái, phải, treo ngược từ trên, và từ dưới: [x, y, góc, lệch x, lệch y]
        const places = [
          [Math.max(leftEdge + 66, 470), 450, 16, -260, 0],
          [Math.min(rightEdge - 66, 1230), 400, -16, 260, 0],
          [Math.min(rightEdge - 74, 1080), 88, 180, 0, -300],
          [860, 588, 0, 0, 330],
        ] as const;
        for (const [k, [x, y, rotation, fromX, fromY]] of places.entries()) {
          const guy = rainbowGuys[k];
          const entered = calm ? 1 : (elapsed - 0.75 - k * 0.2) / 0.35;
          if (!guy || entered <= 0) continue;
          const away = (1 - Math.min(1, entered)) ** 3;
          const up = lift(k);
          const hanging = rotation === 180;
          let angle: number = rotation;
          if (hanging && up !== null && up > -0.3) angle = 180 * Math.max(0, -up / 0.3);
          const dancing = !calm && (up === null || up < -0.28);
          const bounce = dancing ? Math.abs(Math.sin(elapsed * 9 + k)) * 9 * (hanging ? -1 : 1) : 0;
          const unfold = hanging && angle < 180 ? (1 - angle / 180) * 60 : 0;
          const sway = calm ? 0 : 3 * Math.sin(elapsed * 8 + k);
          putGuy(
            guy,
            x + fromX * away,
            y + fromY * away - bounce + unfold,
            angle + sway,
            0.64,
            up,
            time,
          );
          if (!calm && popped <= k) {
            popped = k + 1;
            sound.pop(k);
          }
        }
      }
      if (!flew && (lift(0) ?? 0) > 0) {
        flew = true;
        sound.whoosh();
      }
    }
    pan += (wantedPan - pan) * (phase === 'boil' ? 0.12 : 0.2);
    if (Math.abs(pan) < 0.2 && !wantedPan) pan = 0;
    view.originX = placeOriginX();
    const viewBox = SCENE_VIEW_BOX.replace(/^0/, String(pan));
    scene.setAttribute('viewBox', viewBox);
    over.setAttribute('viewBox', viewBox);
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    const now = clock();
    const dt = Math.min(0.04, now - last);
    last = now;
    // Giảm chuyển động: mọi dao động trang trí đứng yên (HA-07, UI-10).
    const time = calm ? 0.4 : now;
    let current = live.current;
    let elapsed = now - current.startedAt;

    const target: Pose = {
      lx: -86,
      ly: 478,
      rx: 118 + 14 * Math.cos(time * 3),
      ry: 396 + 6 * Math.sin(time * 3),
      tilt: 2 * Math.sin(time * 1.5),
      jump: 0,
    };
    let mood: keyof typeof CHEF_FACES = !calm && now % 3.4 < 0.14 ? 'blink' : 'smile';
    let ladleUp = false;
    let holdsLadle = true;
    let thumb = false;
    let shake = 0;
    let heat = 0;
    let foam = 0;

    if (current.phase === 'toss') {
      const k = elapsed / 0.8;
      mood = 'grin';
      target.lx = -96 + 170 * ease(k * 1.6);
      target.ly = 475 - 95 * Math.sin(Math.min(1, k * 1.2) * Math.PI * 0.75);
      target.tilt = 6;
      for (const [i, item] of tossItems.entries()) {
        const u = (elapsed - i * 0.09) / 0.44;
        show(item, !calm && u > 0 && u < 1);
        if (u > 0 && u < 1) {
          const x = 720 + i * 12 + (140 - i * 12) * u;
          const y = 420 * (1 - u) + 470 * u - 480 * u * (1 - u);
          item.setAttribute(
            'transform',
            `translate(${x} ${y}) rotate(${u * 300}) scale(.3) translate(-100 -100)`,
          );
        } else if (u >= 1 && tossed <= i) {
          tossed = i + 1;
          sound.bubble();
          if (!calm) painter.plop();
        }
      }
      if (elapsed >= TOSS_SECONDS) {
        onPhaseEnd();
        sound.duck(0.12);
        sound.roll();
      }
    } else {
      tossed = 0;
      for (const item of tossItems) show(item, false);
    }

    if (current.phase === 'simmer') {
      if (Math.random() < dt * 9) sound.bubble();
      // Chờ server lâu thì vẫn giữ nhịp sôi mạnh nhất, không giật về đầu.
      const progress = Math.min(1, elapsed / SIMMER_SECONDS);
      shake = 1 + progress * 3.6;
      heat = ease(progress);
      target.tilt = -5;
      if (elapsed >= SIMMER_SECONDS) {
        if (current.ready) {
          onPhaseEnd();
          const rank = tierRank(current.top);
          boiledTwice = false;
          flew = false;
          popped = 0;
          lastStep = 0;
          sound.splash(rank);
          sound.fanfare(current.top);
          if (!calm) painter.burst(current.top, [30, 50, 80, 120][rank] ?? 30);
        } else if (
          Math.floor(elapsed / SIMMER_SECONDS) > Math.floor((elapsed - dt) / SIMMER_SECONDS)
        ) {
          sound.roll();
        }
      }
    }

    // onPhaseEnd có thể vừa đổi bước ngay trong khung hình này.
    current = live.current;
    elapsed = now - current.startedAt;

    if (current.phase === 'boil') {
      const { top, double } = current;
      const rank = tierRank(top);
      const { total, secondBoilAt } = boilTiming(top, double);
      shake = ([3, 4, 6, 8][rank] ?? 3) + (boiledTwice ? 4 : 0);
      heat = 1;
      foam = ease(elapsed / 0.3);
      if (!calm) painter.burst(top, Math.ceil(([1, 2, 4, 5][rank] ?? 1) * dt * 60));
      if (top === 'blue') {
        mood = 'awkward';
        target.tilt = 12;
      } else if (top === 'purple') {
        mood = 'grin';
        thumb = true;
        target.lx = -92;
        target.ly = 372;
      } else if (top === 'gold') {
        mood = 'wow';
        ladleUp = true;
        Object.assign(target, { rx: 112, ry: 268, lx: -104, ly: 300 });
      } else {
        holdsLadle = false;
        if (elapsed < 1.1) {
          mood = 'wow';
          Object.assign(target, { lx: -68, ly: 232, rx: 68, ry: 232 });
          target.tilt = calm ? 0 : 4 * Math.sin(now * 22);
        } else {
          mood = 'grin';
          Object.assign(target, { lx: -112, ly: 220, rx: 112, ry: 220 });
          target.jump = calm ? 0 : -56 * Math.abs(Math.sin((elapsed - 1.1) * 6.5));
        }
      }
      if (double && !boiledTwice && elapsed >= secondBoilAt) {
        boiledTwice = true;
        sound.splash(rank + 1);
        sound.secondBoil();
        if (!calm) {
          painter.thin();
          painter.burst(top, 110);
        }
      }
      if (elapsed >= total) {
        onPhaseEnd();
        current = live.current;
      }
    } else {
      boiledTwice = false;
    }
    doubleText.classList.toggle('go', current.phase === 'boil' && boiledTwice);
    if (current.phase === 'failed') mood = 'awkward';
    if (calm) shake = 0;

    const follow = 1 - Math.exp(-dt * (current.phase === 'toss' ? 30 : 16));
    pose.lx += (target.lx - pose.lx) * follow;
    pose.ly += (target.ly - pose.ly) * follow;
    pose.rx += (target.rx - pose.rx) * follow;
    pose.ry += (target.ry - pose.ry) * follow;
    pose.tilt += (target.tilt - pose.tilt) * follow;
    pose.jump += (target.jump - pose.jump) * follow;

    drawFriends(time, elapsed, current);
    if (mood !== face) {
      face = mood;
      faceSlot.innerHTML = CHEF_FACES[mood];
    }
    const boiling = current.phase === 'boil';
    dim.style.opacity = boiling && current.top === 'rainbow' ? '0.5' : '0';

    const place = `translate(${CHEF_X} ${pose.jump})`;
    chef.setAttribute('transform', place);
    head.setAttribute('transform', `rotate(${pose.tilt} 0 330)`);
    body.setAttribute('transform', `translate(0 ${calm ? 0 : Math.sin(time * 2.4) * 1.5})`);
    arms.innerHTML = `<g transform="${place}">${arm(-56, 382, pose.lx, pose.ly, 1, { thumb })}${arm(56, 382, pose.rx, pose.ry, -1)}</g>`;

    const handX = CHEF_X + pose.rx;
    const handY = pose.ry;
    const tipX = ladleUp ? handX + 16 : 860 + 42 * Math.cos(time * 3);
    const tipY = ladleUp ? handY - 112 : 486 + 8 * Math.sin(time * 3);
    const stick = `M${handX} ${handY}L${tipX} ${tipY}`;
    ladle.innerHTML = holdsLadle
      ? `<path d="${stick}" stroke="${INK}" stroke-width="15"/><path d="${stick}" stroke="#D9A07A" stroke-width="6"/>${ladleUp ? `<ellipse cx="${tipX}" cy="${tipY}" rx="25" ry="20" fill="#E9B892"/>` : ''}`
      : '';

    pot.setAttribute(
      'transform',
      `rotate(${Math.sin(now * 46) * shake * 0.45} 860 600) translate(0 ${-Math.abs(Math.sin(now * 38)) * shake * 0.5})`,
    );
    // HA-02: lỗi thì bếp tắt lửa.
    show(flame, current.phase !== 'failed');
    const flameSize = 1 + heat * 0.35 + (calm ? 0 : 0.1 * Math.sin(time * 20));
    flame.setAttribute('transform', `translate(0 ${606 * (1 - flameSize)}) scale(1 ${flameSize})`);
    const colors = TIER_COLORS[current.top];
    const shade = current.top === 'rainbow' && !calm ? Math.floor(now * 8) % colors.length : 0;
    water.setAttribute('fill', (boiling && colors[shade]) || '#CBE8F2');

    painter.draw(view, now, dt, {
      tier: current.top,
      phase: boiling
        ? 'boiling'
        : current.phase === 'toss' || current.phase === 'simmer'
          ? 'cooking'
          : 'calm',
      elapsed,
      foam,
      heat,
    });
  }
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
  };
}

/** Chạy hoạt ảnh bếp suốt lúc màn hình đang mở. `onPhaseEnd` gọi khi hết giờ của bước hiện tại. */
export function useCookingLoop(
  stageRef: RefObject<HTMLElement | null>,
  live: RefObject<LiveShow>,
  sound: Sound,
  onPhaseEnd: () => void,
) {
  const phaseEnd = useEffectEvent(onPhaseEnd);
  useEffect(() => {
    const stage = stageRef.current;
    return stage ? runCookingLoop(stage, live, sound, () => phaseEnd()) : undefined;
  }, [stageRef, live, sound]);
}
