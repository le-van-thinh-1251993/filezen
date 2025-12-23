"use client";

import { useLanguage } from "@/components/language-context";

interface AdminPageHeaderProps {
  titleKey: string;
  descriptionKey: string;
}

export function AdminPageHeader({ titleKey, descriptionKey }: AdminPageHeaderProps) {
  const { t } = useLanguage();

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        {t[titleKey] || titleKey}
      </h1>
      <p className="text-gray-500 dark:text-gray-400 mt-1">
        {t[descriptionKey] || descriptionKey}
      </p>
    </div>
  );
}






