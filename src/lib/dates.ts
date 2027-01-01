/**
 * Ngày trong app là chuỗi 'YYYY-MM-DD' (CD-06). Tính toán theo UTC để múi giờ
 * của máy không làm lệch ngày; không dùng toISOString().
 */
export type IsoDate = string;

const pad = (value: number) => String(value).padStart(2, '0');

function toUtc(date: IsoDate): Date {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

const fromUtc = (date: Date): IsoDate =>
  `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;

/** Ngày có thật trên lịch, đúng dạng YYYY-MM-DD. */
export const isIsoDate = (value: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && fromUtc(toUtc(value)) === value;

const vietnamDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Ho_Chi_Minh',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Hôm nay theo giờ Việt Nam. */
export function today(now: Date = new Date()): IsoDate {
  const parts = new Map(vietnamDate.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${parts.get('year')}-${parts.get('month')}-${parts.get('day')}`;
}

export function addDays(date: IsoDate, days: number): IsoDate {
  const result = toUtc(date);
  result.setUTCDate(result.getUTCDate() + days);
  return fromUtc(result);
}

/** Thứ Hai của tuần chứa ngày này. */
export const startOfWeek = (date: IsoDate): IsoDate =>
  addDays(date, -((toUtc(date).getUTCDay() + 6) % 7));

export const weekDates = (start: IsoDate): IsoDate[] =>
  Array.from({ length: 7 }, (_, index) => addDays(start, index));

export const isWeekend = (date: IsoDate): boolean => [0, 6].includes(toUtc(date).getUTCDay());

const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/** 'Thứ Ba' */
export const weekdayName = (date: IsoDate): string => WEEKDAYS[toUtc(date).getUTCDay()] ?? '';

/** '02/03' */
export const shortDate = (date: IsoDate): string => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

/** 'Thứ Ba, 02/03' */
export const longDate = (date: IsoDate): string => `${weekdayName(date)}, ${shortDate(date)}`;

const vietnamTime = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  day: '2-digit',
  month: '2-digit',
  hourCycle: 'h23',
});

/** '19:05 02/03' theo giờ Việt Nam, từ mốc thời gian của DB. */
export function dateTime(timestamp: string): string {
  const parts = new Map(
    vietnamTime.formatToParts(new Date(timestamp)).map(({ type, value }) => [type, value]),
  );
  return `${parts.get('hour')}:${parts.get('minute')} ${parts.get('day')}/${parts.get('month')}`;
}
