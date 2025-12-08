// Shared HTTP helpers used by service wrappers
export async function postFormData<T = unknown>(url: string, formData: FormData): Promise<T> {
  const res = await fetch(url, { method: 'POST', body: formData });
  // Let callers decide the expected shape; default to `unknown` for safety
  const json = await res.json().catch(() => ({} as T));
  return json as T;
}

const shared = { postFormData };
export default shared;
