import { postFormData } from '@/lib/shared';

export const excelService = {
  convert: <T = unknown>(formData: FormData): Promise<T> => postFormData<T>('/api/excel/convert', formData),
};
