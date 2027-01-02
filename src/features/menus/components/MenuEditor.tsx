import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Chips } from '../../../components/ui/Chips';
import { Sheet } from '../../../components/ui/Modal';
import { Notice } from '../../../components/ui/Notice';
import { DAILY_SLOTS, type DishCategory, type MealSlot } from '../../../lib/catalog';
import { shortDate, weekdayName } from '../../../lib/dates';
import { errorMessage } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import {
  useSaveMenus,
  useShareMenus,
  useSuggestMenus,
  type MenuConflict,
  type Resolution,
  type SavedMenus,
} from '../api/menusApi';
import {
  canSave,
  createDrafts,
  draftKey,
  toMenuInput,
  type Draft,
  type MenuInput,
} from '../drafts';
import { useSpecialDays } from '../useSpecialDays';
import { ConflictStep } from './ConflictStep';
import { DishSlotStep } from './DishSlotStep';
import { DraftCard } from './DraftCard';

const text = strings.menus;

export type EditorStart =
  | { kind: 'plan'; week: string[]; dates: string[] }
  | { kind: 'meal'; date: string; slot: MealSlot; dishIds: string[] }
  /** Đã có món, còn chọn ngày và buổi (từ thẻ Rung rinh). */
  | { kind: 'dish'; dishId: string; category: DishCategory }
  | { kind: 'drafts'; drafts: Draft[] };

interface MenuEditorProps {
  start: EditorStart;
  /** Gửi cùng nội dung cho người kia duyệt thay vì lưu ngay (F3). */
  onPropose: (menus: MenuInput[]) => Promise<void>;
  /** Chỉ đề xuất, không có nút lưu. */
  proposeOnly?: boolean;
  onClose: () => void;
}

const toggle = <T,>(items: T[], item: T): T[] =>
  items.includes(item) ? items.filter((other) => other !== item) : [...items, item];

/** Soạn thực đơn: chọn ngày và buổi, chọn món, xử lý trùng, rồi báo đã lưu. */
export function MenuEditor({ start, onPropose, proposeOnly = false, onClose }: MenuEditorProps) {
  const { isSpecialDay } = useSpecialDays();
  const suggest = useSuggestMenus();
  const save = useSaveMenus();
  const share = useShareMenus();
  const propose = useMutation({ mutationFn: onPropose });
  const [dates, setDates] = useState(start.kind === 'plan' ? start.dates : []);
  const [slots, setSlots] = useState<MealSlot[]>(['sang', 'trua', 'toi']);
  const [special, setSpecial] = useState(false);
  const [drafts, setDrafts] = useState<Draft[] | null>(() => {
    if (start.kind === 'plan' || start.kind === 'dish') return null;
    if (start.kind === 'drafts') return start.drafts;
    return [{ date: start.date, slot: start.slot, dishIds: start.dishIds, warnings: [] }];
  });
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
        menus: menus.map(toMenuInput),
        resolutions: decided,
        source: start.kind === 'dish' ? 'gacha' : randomized ? 'random' : 'manual',
      },
      {
        onSuccess: (result) => {
          if (result.status === 'saved') return setSaved(result);
          setResolutions(decided);
          setConflicts(result.conflicts);
        },
      },
    );

  if (propose.isSuccess) {
    return (
      <Sheet title={strings.proposals.sentTitle} onClose={onClose}>
        <p role="status">{strings.proposals.sentBody}</p>
        <Button onClick={onClose}>{strings.common.close}</Button>
      </Sheet>
    );
  }

  if (saved) {
    return (
      <Sheet title={text.savedTitle} onClose={onClose}>
        <div role="status">
          {saved.menu_ids.length > 0 && <p>{text.savedBody(saved.menu_ids.length)}</p>}
          {saved.skipped.length > 0 && <p>{text.skippedBody(saved.skipped.length)}</p>}
        </div>
        {saved.menu_ids.length > 0 &&
          (share.isSuccess ? (
            <p role="status">{text.mailQueued}</p>
          ) : (
            <Button
              variant="secondary"
              disabled={share.isPending}
              onClick={() => share.mutate(saved.menu_ids)}
            >
              {text.sendMail}
            </Button>
          ))}
        {share.error && <Notice>{errorMessage(share.error)}</Notice>}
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
        {propose.error && <Notice>{errorMessage(propose.error)}</Notice>}
        {!proposeOnly && (
          <Button
            variant="link"
            disabled={!canSave(drafts) || propose.isPending}
            onClick={() => propose.mutate(drafts.map(toMenuInput))}
          >
            {text.propose}
          </Button>
        )}
        <div className="sticky bottom-0 -mx-4 flex gap-3 bg-bg px-4 py-3">
          {(start.kind === 'plan' || start.kind === 'dish') && (
            <Button variant="secondary" onClick={() => setDrafts(null)}>
              {text.back}
            </Button>
          )}
          <Button
            className="flex-1"
            disabled={!canSave(drafts) || save.isPending || propose.isPending}
            onClick={() =>
              proposeOnly ? propose.mutate(drafts.map(toMenuInput)) : submit(drafts, [])
            }
          >
            {proposeOnly ? strings.proposals.send : text.save}
          </Button>
        </div>
      </Sheet>
    );
  }

  if (start.kind === 'dish') {
    return (
      <Sheet title={text.title} onClose={onClose}>
        <DishSlotStep
          category={start.category}
          onPick={(date, slot) =>
            setDrafts([{ date, slot, dishIds: [start.dishId], warnings: [] }])
          }
        />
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
