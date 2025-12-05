import { mergePdfService } from '@/services/pdf';
import { useCallback } from 'react';

export function useMerge() {
  const endpoint = '/api/pdf/merge';

  const merge = useCallback(async (formData: FormData) => {
    return mergePdfService(formData);
  }, []);

  return { endpoint, merge } as const;
}
