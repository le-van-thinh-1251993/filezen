import { getRequestConfig } from 'next-intl/server';
import { locales } from './config';

export default getRequestConfig(async ({ locale }) => {
  // Kiểm tra locale hợp lệ
  const validLocale = locales.includes(locale as any) ? locale : 'en';
  
  return {
    locale: validLocale, // ⬅️ QUAN TRỌNG: Phải trả về locale
    messages: (await import(`../messages/${validLocale}.json`)).default
  };
});