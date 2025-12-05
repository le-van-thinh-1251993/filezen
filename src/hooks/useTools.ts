"use client";

import { useMemo } from "react";
import { toolCategories, Tool } from "@/app/tools/tools-config";

export function useTools() {
  // Return categories and a flat list of tools
  const categories = useMemo(() => toolCategories, []);
  const allTools = useMemo(() => categories.flatMap((c) => c.tools as Tool[]), [categories]);

  const findToolByHref = (href: string) => allTools.find((t) => t.href === href);

  return { categories, allTools, findToolByHref } as const;
}
