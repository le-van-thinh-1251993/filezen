import { postFormData } from '@/lib/shared';

export const imageService = {
  resize: <T = unknown>(formData: FormData): Promise<T> => postFormData<T>('/api/image/resize', formData),
  convert: <T = unknown>(formData: FormData): Promise<T> => postFormData<T>('/api/image/convert', formData),
  compress: <T = unknown>(formData: FormData): Promise<T> => postFormData<T>('/api/image/compress', formData),
  edit: <T = unknown>(formData: FormData): Promise<T> => postFormData<T>('/api/image/edit', formData),
};
