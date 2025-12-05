export async function postFormData(url: string, formData: FormData) {
  const res = await fetch(url, { method: 'POST', body: formData });
  return res.json();
}

export const excelService = {
  convert: (formData: FormData) => postFormData('/api/excel/convert', formData),
};
