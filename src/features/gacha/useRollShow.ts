import { useCallback, useEffect, useRef, useState } from 'react';
import { groupCards, hasDouble, topTier, type CardGroup, type GachaCard } from './cards';
import type { Sound } from './sound';
import { clock, type LiveShow, type Phase } from './useCookingLoop';

type LoadCards = () => Promise<GachaCard[]>;

interface ShowView {
  phase: Phase;
  groups: CardGroup[];
  /** Món đang hiện ở bước reveal. */
  index: number;
  error: unknown;
}

/** HA-03: các bước bỏ qua được. */
export const isRunning = (phase: Phase): boolean =>
  phase === 'toss' || phase === 'simmer' || phase === 'boil' || phase === 'reveal';

/**
 * Các bước của một lần quay (docs/06-giao-dien.md mục 5.1). Kết quả do `load` mang về,
 * hoạt ảnh chỉ diễn lại; thử lại thì gọi đúng `load` cũ nên giữ nguyên request_id.
 */
export function useRollShow(sound: Sound) {
  const [view, setView] = useState<ShowView>({
    phase: 'idle',
    groups: [],
    index: 0,
    error: null,
  });
  const live = useRef<LiveShow>({
    phase: 'idle',
    startedAt: 0,
    ready: false,
    top: 'blue',
    double: false,
  });
  const loader = useRef<LoadCards | null>(null);
  const skipping = useRef(false);
  /** Kết quả của lượt cũ về muộn thì bỏ. */
  const attempt = useRef(0);

  const enter = useCallback((phase: Phase, change: Partial<ShowView> = {}) => {
    live.current = { ...live.current, phase, startedAt: clock() };
    setView((current) => ({ ...current, ...change, phase }));
  }, []);

  const finish = useCallback(() => {
    enter('summary');
    sound.duck(0.8, 0.4);
  }, [enter, sound]);

  const run = useCallback(
    (load: LoadCards) => {
      const mine = ++attempt.current;
      live.current.ready = false;
      load().then(
        (cards) => {
          if (mine !== attempt.current) return;
          const groups = groupCards(cards);
          live.current = {
            ...live.current,
            ready: true,
            top: topTier(groups),
            double: hasDouble(groups),
          };
          setView((current) => ({ ...current, groups, index: 0 }));
          if (skipping.current) finish();
        },
        (error: unknown) => {
          if (mine !== attempt.current) return;
          skipping.current = false;
          sound.duck(0.8, 0.4);
          enter('failed', { error });
        },
      );
    },
    [enter, finish, sound],
  );

  useEffect(
    () => () => {
      attempt.current++;
    },
    [],
  );

  return {
    view,
    live,
    start: useCallback(
      (load: LoadCards) => {
        loader.current = load;
        skipping.current = false;
        enter('toss', { groups: [], index: 0, error: null });
        sound.start();
        run(load);
      },
      [enter, run, sound],
    ),
    retry: useCallback(() => {
      if (!loader.current) return;
      enter('toss', { error: null });
      run(loader.current);
    }, [enter, run]),
    /** Chưa có kết quả thì nhớ lại, có là vào thẳng tổng kết. */
    skip: useCallback(() => {
      if (live.current.ready) finish();
      else skipping.current = true;
    }, [finish]),
    /** Hết giờ của bước hiện tại. */
    advance: useCallback(() => {
      const { phase } = live.current;
      if (phase === 'toss') enter('simmer');
      if (phase === 'simmer') enter('boil');
      if (phase === 'boil') {
        sound.duck(0.35);
        enter('reveal');
      }
    }, [enter, sound]),
    nextCard: useCallback(() => {
      if (view.index + 1 < view.groups.length) {
        setView((current) => ({ ...current, index: current.index + 1 }));
      } else finish();
    }, [finish, view.index, view.groups.length]),
    close: useCallback(() => enter('idle', { groups: [] }), [enter]),
  };
}
