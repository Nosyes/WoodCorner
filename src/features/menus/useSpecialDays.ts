import { isWeekend } from '../../lib/dates';
import { useHolidays } from '../holidays';

/** TD-03: ngày được xếp Special là cuối tuần hoặc ngày lễ. */
export function useSpecialDays() {
  const holidays = useHolidays();
  const names = new Map(holidays.data?.map((item) => [item.date, item.name]));
  return {
    holidayName: (date: string) => names.get(date),
    isSpecialDay: (date: string) => isWeekend(date) || names.has(date),
  };
}
