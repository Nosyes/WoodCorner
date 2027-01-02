import { useEffect, useRef } from 'react';
import { Button } from '../../../components/ui/Button';
import { strings } from '../../../lib/strings';
import type { CardGroup } from '../cards';
import { CardGrid, type CardActions } from './CardTile';

interface SummaryProps extends CardActions {
  groups: CardGroup[];
  pityThreshold: number;
  onClose: () => void;
}

/** HA-06: mọi món của lượt vừa quay. */
export function Summary({ groups, onClose, ...rest }: SummaryProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <section className="fixed inset-0 z-20 overflow-auto bg-kitchen">
      <div className="mx-auto flex min-h-full max-w-[1000px] flex-col items-center justify-center gap-4 px-4 py-6">
        <h2 ref={heading} tabIndex={-1} className="text-4xl leading-tight outline-none">
          {strings.gacha.summary}
        </h2>
        <CardGrid cards={groups.flatMap((group) => group.items)} {...rest} />
        <Button className="px-9" onClick={onClose}>
          {strings.gacha.back}
        </Button>
      </div>
    </section>
  );
}
