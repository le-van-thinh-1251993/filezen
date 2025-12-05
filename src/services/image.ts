export async function postFormData(url: string, formData: FormData) {
  const res = await fetch(url, { method: 'POST', body: formData });
  return res.json();
}

export const imageService = {
  resize: (formData: FormData) => postFormData('/api/image/resize', formData),
  convert: (formData: FormData) => postFormData('/api/image/convert', formData),
  compress: (formData: FormData) => postFormData('/api/image/compress', formData),
  edit: (formData: FormData) => postFormData('/api/image/edit', formData),
};
