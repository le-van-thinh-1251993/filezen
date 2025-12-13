import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ThemeProvider } from '@/components/theme-provider';
import { LanguageProvider } from '@/components/language-context';
import type { Language } from '@/components/language-context'; 
import { cookies } from 'next/headers';

const inter = Inter({ 
  subsets: ["latin"],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Multi-Tool Online",
  description: "Your All-in-One File Toolkit",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Read language cookie on the server so we can pass initialLanguage
  // to the client LanguageProvider and avoid flash/hydration mismatch.
  const cookieStore = await cookies();
  const cookieLanguage = cookieStore.get?.('language')?.value as string | undefined;
  const allowedLanguages = new Set<Language>(['en','vi','es','fr','de','it','pt','ja','zh','ru','ko','ar','id','ms','pl','sv','th','tr','uk']);
  const initialLanguage: Language = allowedLanguages.has(cookieLanguage as Language)
    ? (cookieLanguage as Language)
    : 'en';
  return (
    <html lang={initialLanguage} className={`${inter.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          storageKey="awesome-theme"
        >
          {/* 2. Bọc toàn bộ nội dung (Header, Main, Footer) vào trong LanguageProvider */}
          <LanguageProvider initialLanguage={initialLanguage as Language}>
            <div className="admin-layout-wrapper">
              <Header />
              <main className="w-full min-h-screen">{children}</main>
              <Footer />
            </div>
          </LanguageProvider>
          
        </ThemeProvider>
      </body>
    </html>
  );
}