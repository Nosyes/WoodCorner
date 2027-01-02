import { useEffect, type ReactNode } from 'react';
import { Button } from '../../../components/ui/Button';
import { errorMessage, toAppError } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import '../../../styles/gacha.css';
import { isRunning, type useRollShow } from '../useRollShow';
import type { useSound } from '../useSound';
import type { CardActions } from './CardTile';
import { CookingScene } from './CookingScene';
import { DishReveal } from './DishReveal';
import { Summary } from './Summary';

const text = strings.gacha;

interface RollShowProps extends CardActions {
  show: ReturnType<typeof useRollShow>;
  audio: ReturnType<typeof useSound>;
  pityThreshold: number;
  /** Bảng điều khiển dưới cảnh bếp, khi bếp không báo lỗi. */
  children: ReactNode;
}

/** Cảnh bếp, từng món hiện ra và màn tổng kết. Không biết kết quả từ đâu tới. */
export function RollShow({ show, audio, pityThreshold, children, ...actions }: RollShowProps) {
  const { phase, groups, index, error } = show.view;
  const { skip } = show;
  const running = isRunning(phase);
  const group = groups[index];

  useEffect(() => {
    if (!running) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') skip();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [running, skip]);

  // Chỉ thử lại khi không rõ server đã nhận chưa; lỗi có mã thì thử lại cũng vậy.
  const canRetry = ['NETWORK', 'UNKNOWN'].includes(toAppError(error).code);

  return (
    <>
      <CookingScene live={show.live} sound={audio.sound} onPhaseEnd={show.advance}>
        <h1 className="absolute top-3 left-4 text-4xl leading-tight">{strings.nav.gacha}</h1>
        {!running && (
          <Button
            aria-pressed={audio.on}
            className="absolute top-3 right-3.5"
            onClick={audio.toggle}
          >
            {audio.on ? text.musicOff : text.musicOn}
          </Button>
        )}
      </CookingScene>
      {phase === 'failed' ? (
        <section role="alert" className="grid justify-items-center gap-3 text-center">
          <p>{errorMessage(error)}</p>
          <div className="flex gap-3">
            {canRetry && <Button onClick={show.retry}>{strings.common.retry}</Button>}
            <Button variant="secondary" onClick={show.close}>
              {text.back}
            </Button>
          </div>
        </section>
      ) : (
        children
      )}
      {phase === 'reveal' && group && (
        <DishReveal
          key={index}
          group={group}
          index={index}
          total={groups.length}
          pityThreshold={pityThreshold}
          sound={audio.sound}
          onNext={show.nextCard}
        />
      )}
      {phase === 'summary' && (
        <Summary groups={groups} pityThreshold={pityThreshold} onClose={show.close} {...actions} />
      )}
      {running && (
        <Button variant="secondary" className="fixed top-3 right-3.5 z-40" onClick={skip}>
          {text.skip}
        </Button>
      )}
    </>
  );
}
