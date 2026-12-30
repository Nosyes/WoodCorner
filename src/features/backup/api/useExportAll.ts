import { useMutation } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';

export function useExportAll() {
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc('export_all');
      if (error) throw error;
      return data;
    },
  });
}
