import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import type { HolidayRow } from '../parseHolidayLines';

export interface Holiday {
  id: string;
  date: string;
  name: string;
  official: boolean;
}

const holidaysKey = ['holidays'] as const;

export function useHolidays() {
  return useQuery({
    queryKey: holidaysKey,
    queryFn: async (): Promise<Holiday[]> => {
      const { data, error } = await supabase
        .from('holidays')
        .select('id, holiday_date, name, source')
        .order('holiday_date');
      if (error) throw error;
      return data.map((row) => ({
        id: row.id,
        date: row.holiday_date,
        name: row.name,
        official: row.source === 'nha_nuoc',
      }));
    },
  });
}

function useHolidayMutation<Input, Output>(mutationFn: (input: Input) => Promise<Output>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: holidaysKey }),
  });
}

export const useSaveHoliday = () =>
  useHolidayMutation(async (input: { holiday: Holiday | null; date: string; name: string }) => {
    const { error } = await supabase.rpc('save_holiday', {
      // Hàm DB nhận null để thêm mới; kiểu sinh tự động không ghi được điều này.
      p_id: (input.holiday?.id ?? null) as string,
      p_date: input.date,
      p_name: input.name,
      p_source: input.holiday?.official ? 'nha_nuoc' : 'tu_them',
    });
    if (error) throw error;
  });

export const useDeleteHoliday = () =>
  useHolidayMutation(async (id: string) => {
    const { error } = await supabase.rpc('delete_holiday', { p_id: id });
    if (error) throw error;
  });

export const useImportHolidays = () =>
  useHolidayMutation(async (rows: HolidayRow[]) => {
    const { data, error } = await supabase.rpc('import_holidays', {
      p_rows: rows.map(({ date, name }) => ({ date, name })),
    });
    if (error) throw error;
    return data;
  });
