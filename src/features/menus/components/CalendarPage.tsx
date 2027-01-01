import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { DishArt } from '../../../components/ui/DishArt';
import { ErrorState, LoadingState } from '../../../components/ui/states';
import { Tag } from '../../../components/ui/Tag';
import { DAILY_SLOTS, type MealSlot } from '../../../lib/catalog';
import {
  addDays,
  isIsoDate,
  isWeekend,
  longDate,
  shortDate,
  startOfWeek,
  today,
  weekDates,
} from '../../../lib/dates';
import { strings } from '../../../lib/strings';
import { useWeekMenus, type Menu } from '../api/menusApi';
import type { MenuInput } from '../drafts';
import { useSpecialDays } from '../useSpecialDays';
import { MenuEditor, type EditorStart } from './MenuEditor';

const text = strings.menus;

export function CalendarPage({ onPropose }: { onPropose: (menus: MenuInput[]) => Promise<void> }) {
  const [params, setParams] = useSearchParams();
  const asked = params.get('tuan') ?? '';
  const start = startOfWeek(isIsoDate(asked) ? asked : today());
  const dates = weekDates(start);
  const menus = useWeekMenus(start);
  const [editor, setEditor] = useState<EditorStart | null>(null);
  const goTo = (date: string) => setParams({ tuan: date });

  const openPlan = () => {
    const upcoming = dates.filter((date) => date >= today());
    setEditor({ kind: 'plan', week: dates, dates: upcoming.length > 0 ? upcoming : dates });
  };

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-3xl">{strings.nav.calendar}</h1>
        <Button onClick={openPlan}>{text.randomWeek}</Button>
      </div>
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="secondary"
          aria-label={text.previousWeek}
          onClick={() => goTo(addDays(start, -7))}
        >
          ←
        </Button>
        <div className="text-center">
          <p className="font-title text-lg font-bold">
            {shortDate(start)} – {shortDate(addDays(start, 6))}
          </p>
          {start !== startOfWeek(today()) && (
            <Button variant="link" onClick={() => goTo(startOfWeek(today()))}>
              {text.thisWeek}
            </Button>
          )}
        </div>
        <Button
          variant="secondary"
          aria-label={text.nextWeek}
          onClick={() => goTo(addDays(start, 7))}
        >
          →
        </Button>
      </div>

      {menus.isPending ? (
        <LoadingState rows={5} />
      ) : menus.isError ? (
        <ErrorState error={menus.error} onRetry={() => void menus.refetch()} />
      ) : (
        <>
          {menus.data.length === 0 && (
            <Card className="text-center">
              <p className="font-title text-lg font-bold">{text.emptyWeekTitle}</p>
              <p>{text.emptyWeekBody}</p>
            </Card>
          )}
          {dates.map((date) => (
            <DayCard
              key={date}
              date={date}
              menus={menus.data.filter((menu) => menu.date === date)}
              onEdit={(slot, dishIds) => setEditor({ kind: 'meal', date, slot, dishIds })}
            />
          ))}
        </>
      )}
      {editor && (
        <MenuEditor start={editor} onPropose={onPropose} onClose={() => setEditor(null)} />
      )}
    </div>
  );
}

interface DayCardProps {
  date: string;
  menus: Menu[];
  onEdit: (slot: MealSlot, dishIds: string[]) => void;
}

function DayCard({ date, menus, onEdit }: DayCardProps) {
  const { holidayName, isSpecialDay } = useSpecialDays();
  const day = longDate(date);
  const holiday = holidayName(date);
  const special = menus.find((menu) => menu.slot === 'ca_ngay');
  const slots: MealSlot[] = special ? ['ca_ngay', 'phu'] : [...DAILY_SLOTS];

  return (
    <Card aria-label={day}>
      <header className="mb-2 flex flex-wrap items-center gap-2">
        <h2 className="text-xl">{day}</h2>
        {date === today() && <Tag tone="mint">{text.today}</Tag>}
        {holiday ? (
          <Tag tone="rainbow">{holiday}</Tag>
        ) : (
          isWeekend(date) && <Tag tone="purple">{text.weekend}</Tag>
        )}
      </header>
      <ul>
        {slots.map((slot) => {
          const dishes = menus.filter((menu) => menu.slot === slot).flatMap((menu) => menu.dishes);
          const name = strings.slots[slot];
          // Bữa phụ luôn thêm được bữa nữa (TD-06), buổi khác thì đổi.
          const replacing = dishes.length > 0 && slot !== 'phu';
          return (
            <li key={slot} className="flex items-start gap-2 border-t border-kitchen py-2">
              <span className="w-16 shrink-0 pt-2 font-bold">{name}</span>
              <ul className="min-w-0 flex-1">
                {dishes.map((dish, index) => (
                  <li key={`${dish.id}-${index}`}>
                    <Link to={`/mon-an/${dish.id}`} className="flex min-h-11 items-center gap-2">
                      <DishArt name={dish.name} category={dish.category} className="size-9" />
                      <span className="min-w-0 break-words">{dish.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                aria-label={replacing ? text.change(name, day) : text.add(name, day)}
                onClick={() =>
                  onEdit(
                    slot,
                    replacing ? dishes.filter((dish) => dish.active).map((dish) => dish.id) : [],
                  )
                }
                className="min-h-11 min-w-11 shrink-0 cursor-pointer rounded-full bg-kitchen px-3 font-bold active:translate-y-0.5"
              >
                {replacing ? text.changeShort : '+'}
              </button>
            </li>
          );
        })}
      </ul>
      {!special && isSpecialDay(date) && (
        <Button variant="link" onClick={() => onEdit('ca_ngay', [])}>
          {text.addSpecial}
        </Button>
      )}
    </Card>
  );
}
