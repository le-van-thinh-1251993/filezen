import { postFormData } from '@/lib/shared';

export const textService = {
  beautifyJson: <T = unknown>(formData: FormData): Promise<T> => postFormData<T>('/api/text/json-beautify', formData),
  base64: <T = unknown>(formData: FormData): Promise<T> => postFormData<T>('/api/text/base64', formData),
};
