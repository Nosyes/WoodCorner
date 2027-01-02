import { addDays, startOfWeek, type IsoDate } from '../../lib/dates';

export const PERIODS = ['today', 'week', 'month', 'year'] as const;
export type Period = (typeof PERIODS)[number];

/** Ngày đầu và cuối của kỳ chứa `today`. Tuần từ thứ Hai đến Chủ nhật. */
export function periodRange(period: Period, today: IsoDate): { from: IsoDate; to: IsoDate } {
  const year = today.slice(0, 4);
  switch (period) {
    case 'today':
      return { from: today, to: today };
    case 'week': {
      const from = startOfWeek(today);
      return { from, to: addDays(from, 6) };
    }
    case 'month': {
      const from = `${today.slice(0, 7)}-01`;
      // Cộng 31 ngày luôn rơi vào tháng sau, lùi về mùng 1 rồi bớt một ngày.
      const nextMonth = `${addDays(from, 31).slice(0, 7)}-01`;
      return { from, to: addDays(nextMonth, -1) };
    }
    case 'year':
      return { from: `${year}-01-01`, to: `${year}-12-31` };
  }
}
