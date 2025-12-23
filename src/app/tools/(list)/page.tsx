"use client";

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/components/language-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, Code, Search, X } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { toolCategories } from "@/lib/tools-data";
import { PremiumBadge, ToolBadge } from "@/components/ui/badges";

export default function ToolsPage() {
  const [query, setQuery] = useState("");
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");

  const filtered = useMemo(() => {
    // If category parameter exists, filter by category id first
    if (categoryParam) {
      const category = toolCategories.find(cat => cat.id === categoryParam);
      if (category) {
        // If there's also a search query, filter tools within the category
        const q = query.trim().toLowerCase();
        if (q) {
          const categoryName = category.nameKey ? (t[category.nameKey] || category.name) : category.name;
          const isCategoryMatch = categoryName.toLowerCase().includes(q);
          const filteredTools = (category.tools || []).filter((tool) => {
            const localizedName = (tool as any).nameKey ? (t[(tool as any).nameKey] || tool.name) : tool.name;
            const localizedDesc = (tool as any).descriptionKey ? (t[(tool as any).descriptionKey] || tool.description || "") : (tool.description || "");
            const nameMatch = (localizedName || "").toLowerCase().includes(q);
            const descMatch = (localizedDesc || "").toLowerCase().includes(q);
            return isCategoryMatch || nameMatch || descMatch;
          });
          return filteredTools.length > 0 ? [{ ...category, tools: filteredTools }] : [];
        }
        return [category];
      }
    }

    const q = query.trim().toLowerCase();
    if (!q) return toolCategories;

    return toolCategories
      .map((cat) => {
        const isCategoryMatch = (cat.nameKey ? (t[cat.nameKey] || cat.name) : cat.name).toLowerCase().includes(q);
        const tools = (cat.tools || []).filter((tool) => {
          const localizedName = (tool as any).nameKey ? (t[(tool as any).nameKey] || tool.name) : tool.name;
          const localizedDesc = (tool as any).descriptionKey ? (t[(tool as any).descriptionKey] || tool.description || "") : (tool.description || "");

          const nameMatch = (localizedName || "").toLowerCase().includes(q);
          const descMatch = (localizedDesc || "").toLowerCase().includes(q);
          return isCategoryMatch || nameMatch || descMatch;
        });
        return { ...cat, tools };
      })
      .filter((cat) => (cat.tools || []).length > 0);
  }, [query, t, categoryParam]);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-16 text-center">
        <h1 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground mb-6">
          {t['all_tools_title'] || 'Explore Tools'}
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
          {t['all_tools_description'] || 'Search and browse our complete collection of PDF, Image, and Text utilities.'}
        </p>

        <div className="max-w-lg mx-auto relative">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder={t['ui.search_placeholder'] || "Search tools (e.g. 'Merge', 'Resize')..."}
              className="w-full h-14 text-lg shadow-lg rounded-full pl-12 pr-12 bg-background border-input focus-visible:ring-blue-500 transition-all"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
          {query && (
            <p className="text-sm text-muted-foreground mt-3 animate-in fade-in">
              {t['ui.found_results_in'] ? t['ui.found_results_in'].replace('{count}', String(filtered.length)) : `Found results in ${filtered.length} categories`}
            </p>
          )}
        </div>
      </div>

      <main className="space-y-20">
        {filtered.length > 0 ? (
          filtered.map((category) => (
            <section key={category.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-3 mb-8 border-b pb-4 border-border">
                {category.icon ? (
                  <category.icon className="w-8 h-8 text-foreground" />
                ) : (
                  <Code className="w-8 h-8 text-blue-600" />
                )}
                <h2 className="text-3xl font-bold tracking-tight text-foreground">
                  {category.nameKey ? (t[category.nameKey] || category.name) : category.name}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {category.tools.map((tool) => (
                  // --- SỬA LỖI TẠI ĐÂY: key={tool.name} ---
                  <Link key={tool.name} href={tool.href} className="group block h-full">
                    <Card className="h-full shadow-sm hover:shadow-xl hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 rounded-xl overflow-hidden bg-card border-border">
                      <CardHeader className="pb-3 pt-8 px-6">
                        <div className="flex items-start justify-between mb-6">
                          <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-2xl group-hover:bg-blue-600 transition-colors duration-300 text-blue-600 group-hover:text-white">
                            {tool.icon ? (
                              <tool.icon className="w-8 h-8 transition-colors" />
                            ) : (
                              <Code className="w-8 h-8 transition-colors" />
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            {(tool as any).isNew && <ToolBadge>New</ToolBadge>}
                            {(tool as any).isPremium && <PremiumBadge />}
                          </div>
                        </div>

                        <CardTitle className="text-xl font-bold text-foreground group-hover:text-blue-600 transition-colors">
                          {(tool as any).nameKey ? (t[(tool as any).nameKey] || tool.name) : tool.name}
                        </CardTitle>
                      </CardHeader>

                      <CardContent className="px-6 pb-8">
                        <CardDescription className="text-sm text-muted-foreground line-clamp-3 leading-relaxed mb-4">
                          {(tool as any).descriptionKey
                            ? (t[(tool as any).descriptionKey] || (tool as any).description || t['ui.default_tool_description'] || "Process your files efficiently with our specialized tool.")
                            : (tool as any).description || t['ui.default_tool_description'] || "Process your files efficiently with our specialized tool."}
                        </CardDescription>

                        <div className="flex items-center text-sm font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                          {t['ui.use_tool'] || 'Use Tool'} <ArrowRight className="ml-2 w-4 h-4" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-6">
              <Search className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-2">{t['noToolsFoundTitle'] || 'No tools found'}</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              {t['noToolsFoundDescription'] || `We couldn't find any tools matching "${query}".`}
            </p>
            <button 
              onClick={() => setQuery("")}
              className="mt-6 text-blue-600 hover:underline font-medium"
            >
              {t['clearSearch'] || 'Clear Search'}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}