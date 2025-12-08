import { postFormData } from '@/lib/shared';

export const wordService = {
  convert: <T = unknown>(formData: FormData): Promise<T> => postFormData<T>('/api/word/convert', formData),
};
