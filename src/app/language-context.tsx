"use client";

// Wrapper: Delegate to canonical implementation in `src/components/language-context`
// Note: `components/language-context.tsx` exports `LanguageProvider` and `useLanguage`.
export { LanguageProvider, useLanguage } from "@/components/language-context";