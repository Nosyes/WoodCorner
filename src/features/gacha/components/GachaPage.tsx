import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { ErrorState, LoadingState } from '../../../components/ui/states';
import { strings } from '../../../lib/strings';
import { useDishes } from '../../dishes';
import { MenuEditor } from '../../menus';
import { useCreateProposal } from '../../proposals';
import { useGachaToday, useRollGacha, type GachaToday, type RollSize } from '../api/gachaApi';
import { EYE_MARKUP } from '../art/kitchen';
import { isRunning, useRollShow } from '../useRollShow';
import { useSound } from '../useSound';
import { CardGrid, type GachaDish } from './CardTile';
import { RollShow } from './RollShow';

const text = strings.gacha;

export function GachaPage() {
  const audio = useSound();
  const show = useRollShow(audio.sound);
  const { phase } = show.view;
  // Đang diễn thì không tải lại, để bộ đếm và danh sách thẻ không lộ kết quả trước.
  const today = useGachaToday(phase === 'idle' || phase === 'summary');
  const rollGacha = useRollGacha();
  const createProposal = useCreateProposal();
  const [spent, setSpent] = useState(0);
  const [planning, setPlanning] = useState<{ dish: GachaDish; proposeOnly: boolean } | null>(null);

  const actions = {
    onPlan: (dish: GachaDish) => setPlanning({ dish, proposeOnly: false }),
    onPropose: (dish: GachaDish) => setPlanning({ dish, proposeOnly: true }),
  };

  const roll = (count: RollSize, cost: number) => {
    const requestId = crypto.randomUUID();
    setSpent(cost);
    show.start(() => rollGacha.mutateAsync({ count, requestId }));
  };

  return (
    <div className="grid gap-4">
      <RollShow
        show={show}
        audio={audio}
        pityThreshold={today.data?.pityThreshold ?? 0}
        {...actions}
      >
        {today.data ? (
          <ControlPanel
            today={today.data}
            spent={isRunning(phase) ? spent : 0}
            busy={phase !== 'idle' || today.isFetching}
            onRoll={roll}
          />
        ) : today.isError ? (
          <ErrorState error={today.error} onRetry={() => void today.refetch()} />
        ) : (
          <LoadingState rows={2} />
        )}
      </RollShow>

      {today.data && today.data.cards.length > 0 && (
        <section className="grid gap-3" aria-label={text.today}>
          <h2 className="text-2xl">{text.today}</h2>
          <CardGrid
            cards={today.data.cards}
            pityThreshold={today.data.pityThreshold}
            {...actions}
          />
        </section>
      )}

      {planning && (
        <MenuEditor
          start={{ kind: 'dish', dishId: planning.dish.id, category: planning.dish.category }}
          proposeOnly={planning.proposeOnly}
          onPropose={async (menus) => {
            await createProposal.mutateAsync({ type: 'menu', payload: { menus } });
          }}
          onClose={() => setPlanning(null)}
        />
      )}
    </div>
  );
}

interface ControlPanelProps {
  today: GachaToday;
  /** Mắt vừa dùng cho lượt đang diễn. */
  spent: number;
  busy: boolean;
  onRoll: (count: RollSize, cost: number) => void;
}

function ControlPanel({ today, spent, busy, onRoll }: ControlPanelProps) {
  const dishes = useDishes();
  const active = dishes.data?.filter((dish) => dish.active);
  const noDishes = active?.length === 0;
  const noSpecial = active?.every((dish) => dish.category !== 'special');
  const { dailyEyes, pityLeft, pityThreshold, countsRolls, costs } = today;
  const eyes = Math.max(0, today.eyesLeft - spent);
  const pityText =
    pityLeft > 1
      ? (countsRolls ? text.pityLeftRolls : text.pityLeft)(pityLeft)
      : countsRolls
        ? text.pityNextRoll
        : text.pityNext;

  return (
    <div className="mx-auto grid w-full max-w-[520px] justify-items-center gap-3">
      <p className="flex flex-wrap items-center justify-center gap-1.5">
        {Array.from({ length: dailyEyes }, (_, index) => (
          <svg
            key={index}
            viewBox="0 0 34 26"
            aria-hidden="true"
            className={`h-6.5 w-8.5 ${index < eyes ? '' : 'opacity-20'}`}
            dangerouslySetInnerHTML={{ __html: EYE_MARKUP }}
          />
        ))}
        <span>{text.eyes(eyes, dailyEyes)}</span>
      </p>

      <div className="w-full text-center text-[15px]">
        {noSpecial ? text.noSpecial : pityText}
        <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-kitchen">
          <div
            className="h-full w-full origin-left bg-tier-rainbow transition-transform duration-400"
            style={{ transform: `scaleX(${1 - pityLeft / pityThreshold})` }}
          />
        </div>
      </div>

      {noDishes ? (
        <Card className="text-center">
          <p>{text.noDishes}</p>
          <Link to="/mon-an" className="inline-flex min-h-11 items-center font-bold underline">
            {strings.nav.dishes}
          </Link>
        </Card>
      ) : (
        <div className="flex w-full gap-2.5">
          {([1, 5] as const).map((count) => (
            <Button
              key={count}
              className="flex-1 text-lg leading-tight"
              disabled={busy || eyes < costs[count]}
              onClick={() => onRoll(count, costs[count])}
            >
              {text.roll(count)}
              <span className="block font-body text-sm">{text.cost(costs[count])}</span>
            </Button>
          ))}
        </div>
      )}
      {!noDishes && !busy && eyes < costs[1] && <p role="status">{text.noEyes}</p>}
    </div>
  );
}
