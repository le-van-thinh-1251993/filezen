// src/i18n/config.ts
export const locales = ['en', 'vi', 'es', 'fr', 'de', 'ja'] as const;
export const defaultLocale = 'en';
export type Locale = (typeof locales)[number];