import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Chips } from '../../../components/ui/Chips';
import { DAILY_SLOTS, type DishCategory, type MealSlot } from '../../../lib/catalog';
import { addDays, shortDate, today, weekdayName } from '../../../lib/dates';
import { strings } from '../../../lib/strings';
import { defaultSlot } from '../drafts';
import { useSpecialDays } from '../useSpecialDays';

const text = strings.menus;
const DAYS_AHEAD = 14;

interface DishSlotStepProps {
  category: DishCategory;
  onPick: (date: string, slot: MealSlot) => void;
}

/** Chọn ngày và buổi cho một món có sẵn. Món Special chỉ thấy ngày hợp lệ (RR-06, TD-03). */
export function DishSlotStep({ category, onPick }: DishSlotStepProps) {
  const { isSpecialDay } = useSpecialDays();
  const special = category === 'special';
  const dates = Array.from({ length: DAYS_AHEAD }, (_, index) => addDays(today(), index)).filter(
    (date) => !special || isSpecialDay(date),
  );
  const [chosen, setChosen] = useState<string | null>(null);
  const [slot, setSlot] = useState<MealSlot>(defaultSlot(category));
  const date = chosen ?? dates[0];

  return (
    <>
      <h3 className="text-lg">{text.days}</h3>
      <Chips
        label={text.days}
        options={dates.map((value) => ({
          value,
          label: `${weekdayName(value)} ${shortDate(value)}`,
        }))}
        selected={date ? [date] : []}
        onToggle={setChosen}
      />
      {special ? (
        <p>{text.specialDaysOnly}</p>
      ) : (
        <>
          <h3 className="text-lg">{text.slots}</h3>
          <Chips
            label={text.slots}
            options={DAILY_SLOTS.map((value) => ({ value, label: strings.slots[value] }))}
            selected={[slot]}
            onToggle={setSlot}
          />
        </>
      )}
      <Button disabled={!date} onClick={() => date && onPick(date, slot)}>
        {text.next}
      </Button>
    </>
  );
}
