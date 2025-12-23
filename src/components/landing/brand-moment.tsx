"use client";

import { useLanguage } from "@/components/language-context";

export function BrandMoment() {
  const { t } = useLanguage();

  return (
    <section className="py-20 md:py-32 px-4 bg-blue-600 dark:bg-blue-800 text-white">
      <div className="container mx-auto text-center">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight">
          {t['landing.brand.moment'] || 'Your files in. Your stress out.'}
        </h2>
      </div>
    </section>
  );
}


