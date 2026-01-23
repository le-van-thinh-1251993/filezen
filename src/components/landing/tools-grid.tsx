"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/language-context";
import { toolCategories } from "@/lib/tools-data";
import type { ToolItem, ToolCategory } from "@/lib/types";

// Featured tools theo design spec
const FEATURED_TOOLS = [
  { categoryId: "pdf-tools", toolName: "Merge PDF" },
  { categoryId: "pdf-tools", toolName: "Compress PDF" },
  { categoryId: "pdf-tools", toolName: "PDF to Word" },
  { categoryId: "pdf-tools", toolName: "Split PDF" },
  { categoryId: "image-tools", toolName: "Image to PDF" },
  { categoryId: "pdf-tools", toolName: "Edit PDF" },
  { categoryId: "word-tools", toolName: "Text Duplicate Finder" },
];

export function ToolsGrid() {
  const { t } = useLanguage();

  // Tìm các tools từ toolCategories
  type FeaturedTool = ToolItem & {
    category: ToolCategory;
  };

  const featuredToolsRaw = FEATURED_TOOLS.map(({ categoryId, toolName }) => {
    const category = toolCategories.find(cat => cat.id === categoryId);
    if (!category) return null;
    const tool = category.tools.find(t => t.name === toolName);
    return tool ? { ...tool, category } : null;
  });

  const featuredTools = featuredToolsRaw.filter((tool): tool is FeaturedTool => {
    return tool !== null && tool !== undefined;
  });

  return (
    <section className="py-16 md:py-24 px-4">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredTools.map((tool) => {
            const localizedName = tool.nameKey ? (t[tool.nameKey] || tool.name) : tool.name;
            const localizedDesc = tool.descriptionKey
              ? (t[tool.descriptionKey] || tool.description || "")
              : (tool.description || "");

            return (
              <Link
                href={tool.href}
                key={tool.name}
                className="group block h-full"
              >
                <Card className="h-full shadow-sm hover:shadow-xl hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 rounded-xl overflow-hidden border-slate-200">
                  <CardHeader className="pb-3 pt-8 px-6">
                    <div className="flex items-start justify-between mb-6">
                      <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-2xl group-hover:bg-blue-600 transition-colors duration-300 text-blue-600 group-hover:text-white group-hover:animate-[shake_0.2s_ease-in-out]">
                        {tool.icon ? (
                          <tool.icon className="w-10 h-10 transition-colors" />
                        ) : null}
                      </div>
                    </div>
                    <CardTitle className="text-2xl font-bold text-foreground group-hover:text-blue-600 transition-colors">
                      {localizedName}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-6 pb-8">
                    <CardDescription className="text-base text-muted-foreground line-clamp-2 leading-relaxed mb-4">
                      {localizedDesc}
                    </CardDescription>
                    <p className="text-sm text-muted-foreground mb-4">
                      {t['landing.tools.doneInSeconds'] || 'Done in seconds'}
                    </p>
                    <div className="flex items-center text-sm font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                      {t['ui.use_tool'] || 'Use Tool'} <ArrowRight className="ml-2 w-5 h-5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}


