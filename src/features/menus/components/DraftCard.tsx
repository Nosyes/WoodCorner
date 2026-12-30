import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { DishArt } from '../../../components/ui/DishArt';
import type { DishCategory } from '../../../lib/catalog';
import { longDate } from '../../../lib/dates';
import { strings } from '../../../lib/strings';
import { useDishes } from '../../dishes';
import { missingCategories, type Draft } from '../drafts';
import { DishPicker } from './DishPicker';

const text = strings.menus;

interface DraftCardProps {
  draft: Draft;
  busy: boolean;
  onChange: (draft: Draft) => void;
  onRandom: () => void;
  onRemove: (() => void) | undefined;
}

export function DraftCard({ draft, busy, onChange, onRandom, onRemove }: DraftCardProps) {
  const dishes = useDishes();
  // Món đang đổi, hoặc 'add' khi thêm món.
  const [picking, setPicking] = useState<{ id: string; category: DishCategory } | 'add' | null>(
    null,
  );
  const title = `${strings.slots[draft.slot]}, ${longDate(draft.date)}`;
  const chosen = draft.dishIds.flatMap((id) => dishes.data?.find((dish) => dish.id === id) ?? []);
  const missing = missingCategories(
    draft.slot,
    chosen.map((dish) => dish.category),
  );
  const setDishes = (dishIds: string[]) => onChange({ ...draft, dishIds, warnings: [] });

  return (
    <Card aria-label={title}>
      <header className="flex items-center justify-between gap-2">
        <h3 className="text-lg">{title}</h3>
        {onRemove && (
          <button
            type="button"
            aria-label={text.removeDraft(title)}
            onClick={onRemove}
            className="size-11 cursor-pointer rounded-full bg-kitchen font-bold"
          >
            ✕
          </button>
        )}
      </header>
      {chosen.length === 0 && <p className="py-2">{text.noDish}</p>}
      <ul>
        {chosen.map((dish) => (
          <li key={dish.id} className="flex items-center gap-2 py-1">
            <DishArt name={dish.name} category={dish.category} className="size-11" />
            <span className="min-w-0 flex-1 break-words">{dish.name}</span>
            <button
              type="button"
              aria-label={text.swapDish(dish.name)}
              onClick={() => setPicking({ id: dish.id, category: dish.category })}
              className="min-h-11 cursor-pointer rounded-full bg-kitchen px-3 font-bold"
            >
              {text.changeShort}
            </button>
            <button
              type="button"
              aria-label={text.removeDish(dish.name)}
              onClick={() => setDishes(draft.dishIds.filter((id) => id !== dish.id))}
              className="size-11 cursor-pointer rounded-full font-bold"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
      {draft.warnings.map((warning) => (
        <p key={`${warning.category}${warning.reason}`} className="py-1 text-sm">
          {(warning.reason === 'repeated' ? text.repeated : text.notEnough)(
            strings.categories[warning.category],
          )}
        </p>
      ))}
      {missing.length > 0 && (
        <p className="py-1 text-sm">
          {text.missing(missing.map((category) => strings.categories[category]).join(', '))}
        </p>
      )}
      <div className="mt-2 flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={() => setPicking('add')}>
          {text.addDish}
        </Button>
        <Button variant="secondary" className="flex-1" disabled={busy} onClick={onRandom}>
          {text.random}
        </Button>
      </div>
      {picking && (
        <DishPicker
          slot={draft.slot}
          selected={draft.dishIds}
          initialCategory={picking === 'add' ? null : picking.category}
          onClose={() => setPicking(null)}
          onPick={(id) => {
            if (picking !== 'add') {
              // Đổi sang món đã có trong bữa thì chỉ bỏ món cũ.
              setDishes([
                ...new Set(draft.dishIds.map((other) => (other === picking.id ? id : other))),
              ]);
              setPicking(null);
            } else if (draft.slot === 'ca_ngay') {
              setDishes([id]);
              setPicking(null);
            } else {
              setDishes(
                draft.dishIds.includes(id)
                  ? draft.dishIds.filter((other) => other !== id)
                  : [...draft.dishIds, id],
              );
            }
          }}
        />
      )}
    </Card>
  );
}
