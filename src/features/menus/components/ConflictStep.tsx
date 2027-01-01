import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { longDate } from '../../../lib/dates';
import { strings } from '../../../lib/strings';
import { useDishes } from '../../dishes';
import type { MenuConflict, Resolution } from '../api/menusApi';
import { draftKey, type Draft } from '../drafts';

const text = strings.menus;

interface ConflictStepProps {
  /** Chữ trên nút cuối, mặc định là lưu. */
  doneLabel?: string;
  conflicts: MenuConflict[];
  drafts: Omit<Draft, 'warnings'>[];
  pending: boolean;
  onBack: () => void;
  onDone: (choices: Resolution[]) => void;
}

/** TD-06, TD-07: thực đơn cũ và mới cạnh nhau, chọn riêng từng buổi. */
export function ConflictStep({
  conflicts,
  drafts,
  pending,
  onBack,
  onDone,
  doneLabel = text.save,
}: ConflictStepProps) {
  const dishes = useDishes();
  const [choices, setChoices] = useState<Record<string, Resolution['keep']>>({});
  const nameOf = (id: string) => dishes.data?.find((dish) => dish.id === id)?.name ?? '';

  const decided = conflicts.flatMap(({ meal_date, slot }) => {
    const keep = choices[draftKey({ date: meal_date, slot })];
    return keep ? [{ meal_date, slot, keep }] : [];
  });

  return (
    <>
      <p>{text.conflictBody}</p>
      {conflicts.map(({ meal_date: date, slot, existing }) => {
        const key = draftKey({ date, slot });
        const title = `${strings.slots[slot]}, ${longDate(date)}`;
        const fresh = drafts.find((draft) => draftKey(draft) === key);
        const sides = [
          {
            keep: 'old' as const,
            label: text.keepOld,
            lines: existing.flatMap((menu) =>
              menu.dishes.map((dish) =>
                menu.slot === slot ? dish.name : `${strings.slots[menu.slot]}: ${dish.name}`,
              ),
            ),
          },
          {
            keep: 'new' as const,
            label: text.keepNew,
            lines: fresh?.dishIds.map(nameOf) ?? [],
          },
        ];
        return (
          <Card key={key}>
            <fieldset>
              <legend className="mb-2 font-title text-lg font-bold">{title}</legend>
              <div className="grid grid-cols-2 gap-2">
                {sides.map((side) => (
                  <label
                    key={side.keep}
                    className="cursor-pointer rounded-card border-4 border-kitchen p-2 has-checked:border-pink has-focus-visible:outline-3 has-focus-visible:outline-ink"
                  >
                    <input
                      type="radio"
                      name={key}
                      checked={choices[key] === side.keep}
                      onChange={() => setChoices({ ...choices, [key]: side.keep })}
                      className="mr-2 size-5 align-middle accent-pink"
                    />
                    <span className="font-bold">{side.label}</span>
                    <ul className="mt-1 text-sm">
                      {side.lines.map((line, index) => (
                        <li key={index} className="break-words">
                          {line}
                        </li>
                      ))}
                    </ul>
                  </label>
                ))}
              </div>
            </fieldset>
          </Card>
        );
      })}
      <div className="flex gap-3">
        <Button variant="secondary" onClick={onBack}>
          {text.back}
        </Button>
        <Button
          className="flex-1"
          disabled={decided.length < conflicts.length || pending}
          onClick={() => onDone(decided)}
        >
          {doneLabel}
        </Button>
      </div>
    </>
  );
}
