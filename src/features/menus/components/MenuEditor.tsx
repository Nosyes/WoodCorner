import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Chips } from '../../../components/ui/Chips';
import { Sheet } from '../../../components/ui/Modal';
import { Notice } from '../../../components/ui/Notice';
import { DAILY_SLOTS, type MealSlot } from '../../../lib/catalog';
import { shortDate, weekdayName } from '../../../lib/dates';
import { errorMessage } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import {
  useSaveMenus,
  useSuggestMenus,
  type MenuConflict,
  type Resolution,
  type SavedMenus,
} from '../api/menusApi';
import { canSave, createDrafts, draftKey, type Draft } from '../drafts';
import { useSpecialDays } from '../useSpecialDays';
import { ConflictStep } from './ConflictStep';
import { DraftCard } from './DraftCard';

const text = strings.menus;

export type EditorStart =
  | { kind: 'plan'; week: string[]; dates: string[] }
  | { kind: 'meal'; date: string; slot: MealSlot; dishIds: string[] };

const toggle = <T,>(items: T[], item: T): T[] =>
  items.includes(item) ? items.filter((other) => other !== item) : [...items, item];

/** Soạn thực đơn: chọn ngày và buổi, chọn món, xử lý trùng, rồi báo đã lưu. */
export function MenuEditor({ start, onClose }: { start: EditorStart; onClose: () => void }) {
  const { isSpecialDay } = useSpecialDays();
  const suggest = useSuggestMenus();
  const save = useSaveMenus();
  const [dates, setDates] = useState(start.kind === 'plan' ? start.dates : [start.date]);
  const [slots, setSlots] = useState<MealSlot[]>(['sang', 'trua', 'toi']);
  const [special, setSpecial] = useState(false);
  const [drafts, setDrafts] = useState<Draft[] | null>(
    start.kind === 'meal'
      ? [{ date: start.date, slot: start.slot, dishIds: start.dishIds, warnings: [] }]
      : null,
  );
  const [randomized, setRandomized] = useState(false);
  const [resolutions, setResolutions] = useState<Resolution[]>([]);
  const [conflicts, setConflicts] = useState<MenuConflict[] | null>(null);
  const [saved, setSaved] = useState<SavedMenus | null>(null);

  const orderedSlots = DAILY_SLOTS.filter((slot) => slots.includes(slot));

  const randomAll = () =>
    suggest.mutate(
      { dates, slots: orderedSlots, special },
      {
        onSuccess: ({ menus, warnings }) => {
          setRandomized(true);
          setDrafts(
            menus.map(({ meal_date: date, slot, dish_ids: dishIds }) => ({
              date,
              slot,
              dishIds,
              warnings: warnings.filter((item) => item.meal_date === date && item.slot === slot),
            })),
          );
        },
      },
    );

  const updateDraft = (changed: Draft) =>
    setDrafts(
      (current) =>
        current?.map((draft) => (draftKey(draft) === draftKey(changed) ? changed : draft)) ?? null,
    );

  const randomOne = (draft: Draft) =>
    suggest.mutate(
      {
        dates: [draft.date],
        slots: draft.slot === 'ca_ngay' ? [] : [draft.slot],
        special: draft.slot === 'ca_ngay',
      },
      {
        onSuccess: ({ menus, warnings }) => {
          setRandomized(true);
          updateDraft({ ...draft, dishIds: menus[0]?.dish_ids ?? [], warnings });
        },
      },
    );

  const submit = (menus: Draft[], decided: Resolution[]) =>
    save.mutate(
      {
        menus: menus.map(({ date, slot, dishIds }) => ({
          meal_date: date,
          slot,
          dish_ids: dishIds,
        })),
        resolutions: decided,
        source: randomized ? 'random' : 'manual',
      },
      {
        onSuccess: (result) => {
          if (result.status === 'saved') return setSaved(result);
          setResolutions(decided);
          setConflicts(result.conflicts);
        },
      },
    );

  if (saved) {
    return (
      <Sheet title={text.savedTitle} onClose={onClose}>
        <div role="status">
          {saved.menu_ids.length > 0 && <p>{text.savedBody(saved.menu_ids.length)}</p>}
          {saved.skipped.length > 0 && <p>{text.skippedBody(saved.skipped.length)}</p>}
        </div>
        <Button onClick={onClose}>{strings.common.close}</Button>
      </Sheet>
    );
  }

  if (drafts && conflicts) {
    return (
      <Sheet title={text.conflictTitle} onClose={onClose}>
        <ConflictStep
          key={conflicts.map((item) => `${item.meal_date}${item.slot}`).join()}
          conflicts={conflicts}
          drafts={drafts}
          pending={save.isPending}
          onBack={() => {
            setConflicts(null);
            setResolutions([]);
          }}
          onDone={(choices) => submit(drafts, [...resolutions, ...choices])}
        />
        {save.error && <Notice>{errorMessage(save.error)}</Notice>}
      </Sheet>
    );
  }

  if (drafts) {
    return (
      <Sheet title={text.title} onClose={onClose}>
        {drafts.map((draft) => (
          <DraftCard
            key={draftKey(draft)}
            draft={draft}
            busy={suggest.isPending}
            onChange={updateDraft}
            onRandom={() => randomOne(draft)}
            onRemove={
              drafts.length > 1
                ? () => setDrafts(drafts.filter((other) => other !== draft))
                : undefined
            }
          />
        ))}
        {suggest.error && <Notice>{errorMessage(suggest.error)}</Notice>}
        {save.error && <Notice>{errorMessage(save.error)}</Notice>}
        <div className="sticky bottom-0 -mx-4 flex gap-3 bg-bg px-4 py-3">
          {start.kind === 'plan' && (
            <Button variant="secondary" onClick={() => setDrafts(null)}>
              {text.back}
            </Button>
          )}
          <Button
            className="flex-1"
            disabled={!canSave(drafts) || save.isPending}
            onClick={() => submit(drafts, [])}
          >
            {text.save}
          </Button>
        </div>
      </Sheet>
    );
  }

  const ready = dates.length > 0 && slots.length > 0;
  return (
    <Sheet title={text.title} onClose={onClose}>
      <h3 className="text-lg">{text.days}</h3>
      <Chips
        label={text.days}
        options={(start.kind === 'plan' ? start.week : dates).map((date) => ({
          value: date,
          label: `${weekdayName(date)} ${shortDate(date)}`,
        }))}
        selected={dates}
        onToggle={(date) => setDates(toggle(dates, date))}
      />
      <h3 className="text-lg">{text.slots}</h3>
      <Chips
        label={text.slots}
        options={DAILY_SLOTS.map((slot) => ({ value: slot, label: strings.slots[slot] }))}
        selected={slots}
        onToggle={(slot) => setSlots(toggle(slots, slot))}
      />
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold">
        <input
          type="checkbox"
          checked={special}
          onChange={(event) => setSpecial(event.target.checked)}
          className="size-6 accent-pink"
        />
        {text.withSpecial}
      </label>
      {suggest.error && <Notice>{errorMessage(suggest.error)}</Notice>}
      <div className="flex gap-3">
        <Button className="flex-1" disabled={!ready || suggest.isPending} onClick={randomAll}>
          {text.random}
        </Button>
        <Button
          variant="secondary"
          className="flex-1"
          disabled={!ready}
          onClick={() => {
            setRandomized(false);
            setDrafts(createDrafts(dates, orderedSlots, special, isSpecialDay));
          }}
        >
          {text.manual}
        </Button>
      </div>
    </Sheet>
  );
}
