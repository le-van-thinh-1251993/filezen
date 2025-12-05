export async function postFormData(url: string, formData: FormData) {
  const res = await fetch(url, { method: 'POST', body: formData });
  return res.json();
}

export const textService = {
  beautifyJson: (formData: FormData) => postFormData('/api/text/json-beautify', formData),
  base64: (formData: FormData) => postFormData('/api/text/base64', formData),
};
