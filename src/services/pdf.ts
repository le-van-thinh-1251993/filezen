import { postFormData } from '@/lib/shared';

export const pdfService = {
  merge: <T = unknown>(formData: FormData): Promise<T> => postFormData<T>('/api/pdf/merge', formData),
  split: <T = unknown>(formData: FormData): Promise<T> => postFormData<T>('/api/pdf/split', formData),
  compress: <T = unknown>(formData: FormData): Promise<T> => postFormData<T>('/api/pdf/compress', formData),
  edit: <T = unknown>(formData: FormData): Promise<T> => postFormData<T>('/api/pdf/edit', formData),
};

export async function mergePdfService(formData: FormData) {
  const res = await fetch('/api/pdf/merge', {
    method: 'POST',
    body: formData,
  });

  const json = await res.json().catch(() => ({ success: false, error: 'Invalid server response' }));
  return { ok: res.ok, status: res.status, body: json };
}
