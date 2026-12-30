import { isIsoDate } from '../../lib/dates';

export interface HolidayRow {
  date: string;
  name: string;
}

/** Đọc các dòng dạng "2027-02-06 Mùng 1 Tết". Bỏ dòng trống, báo số thứ tự dòng sai. */
export function parseHolidayLines(text: string): { rows: HolidayRow[]; invalidLines: number[] } {
  const rows: HolidayRow[] = [];
  const invalidLines: number[] = [];
  text.split(/\r?\n/).forEach((line, index) => {
    const clean = line.trim();
    if (clean === '') return;
    const [, date = '', name = ''] = /^(\S+)\s+(.+)$/.exec(clean) ?? [];
    if (isIsoDate(date)) rows.push({ date, name });
    else invalidLines.push(index + 1);
  });
  return { rows, invalidLines };
}
