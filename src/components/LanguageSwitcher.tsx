'use client';

import { useState } from 'react';
import { useLanguage, type Language } from './language-context';
import { languages } from '@/lib/languages';
import { Globe, Check } from 'lucide-react';

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const handleLanguageChange = (langCode: Language) => {
    setLanguage(langCode);
    setIsOpen(false);
    // Language is automatically saved to localStorage and cookie by LanguageProvider
  };

  const currentLanguage = languages.find(l => l.code === language);
  const enabledLanguages = languages.filter(l => ['en', 'vi'].includes(l.code));

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-foreground hover:bg-accent rounded-lg transition-colors"
      >
        <Globe className="h-4 w-4" />
        <span>{currentLanguage?.native || 'English'}</span>
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full right-0 mt-2 w-48 bg-background border border-border rounded-lg shadow-lg z-50 overflow-hidden">
            {enabledLanguages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code as Language)}
                className={`w-full flex items-center justify-between px-4 py-2 text-sm text-left hover:bg-accent transition-colors ${
                  language === lang.code ? 'bg-accent font-semibold' : ''
                }`}
              >
                <span>{lang.native}</span>
                {language === lang.code && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

