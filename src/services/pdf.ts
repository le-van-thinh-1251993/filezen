export async function postFormData(url: string, formData: FormData) {
  const res = await fetch(url, { method: 'POST', body: formData });
  return res.json();
}

export const pdfService = {
  merge: (formData: FormData) => postFormData('/api/pdf/merge', formData),
  split: (formData: FormData) => postFormData('/api/pdf/split', formData),
  compress: (formData: FormData) => postFormData('/api/pdf/compress', formData),
  edit: (formData: FormData) => postFormData('/api/pdf/edit', formData),
};
export async function mergePdfService(formData: FormData) {
  const res = await fetch('/api/pdf/merge', {
    method: 'POST',
    body: formData,
  });

  const json = await res.json().catch(() => ({ success: false, error: 'Invalid server response' }));
  return { ok: res.ok, status: res.status, body: json };
}
