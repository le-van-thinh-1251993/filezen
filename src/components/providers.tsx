"use client";

import { ReactNode } from 'react';
import { ThemeProvider } from '@/components/theme-provider';
import { LanguageProvider } from '@/components/language-context';
import type { Language } from '@/components/language-context';
import { SessionProvider } from 'next-auth/react';

interface ProvidersProps {
  children: ReactNode;
  initialLanguage: Language;
}

export function Providers({ children, initialLanguage }: ProvidersProps) {
  return (
    <SessionProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
        storageKey="filezen-theme"
      >
        <LanguageProvider initialLanguage={initialLanguage}>
          {children}
        </LanguageProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}

