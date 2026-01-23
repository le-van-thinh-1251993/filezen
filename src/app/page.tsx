"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, Code, Search, X } from "lucide-react";
import { PremiumBadge, ToolBadge } from "@/components/ui/badges";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { toolCategories } from "@/lib/tools-data";
import { useLanguage } from "@/components/language-context";
import { HeroSection } from "@/components/landing/hero-section";
import { ToolsGrid } from "@/components/landing/tools-grid";
import { WhyFilezen } from "@/components/landing/why-filezen";
import { BrandMoment } from "@/components/landing/brand-moment";
import { cn } from "@/lib/utils";

export default function Home() {
  const [query, setQuery] = useState("");
  const { t } = useLanguage();

  // Restore saved search on load
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("home-search");
    if (saved) setQuery(saved);
  }, []);

  // Persist search as user types
  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("home-search", query);
  }, [query]);

  // Filtering logic
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    return toolCategories
      .map((cat) => {
        const catName = cat.nameKey ? (t[cat.nameKey] || cat.name) : cat.name;
        const isCategoryMatch = (catName || "").toLowerCase().includes(q);
        const tools = (cat.tools || []).filter((tool) => {
          const localizedName = (tool as any).nameKey ? (t[(tool as any).nameKey] || tool.name) : tool.name;
          const nameMatch = (localizedName || "").toLowerCase().includes(q);
          const descMatch = (tool.description || "").toLowerCase().includes(q);
          return isCategoryMatch || nameMatch || descMatch;
        });

        return { ...cat, tools };
      })
      .filter((cat) => (cat.tools || []).length > 0);
  }, [query, t]);

  const hasQuery = query.trim().length > 0;

  return (
    <div className="min-h-screen">
      {!hasQuery && <HeroSection />}

      {/* 
        SEARCH BAR SECTION 
        Kept outside the conditional rendering of main content to prevent unmounting/remounting
        which causes focus loss.
      */}
      <div className={cn(
        "container mx-auto px-4 transition-all duration-300",
        hasQuery ? "pt-12 pb-8" : "mb-16"
      )}>
        <div className="max-w-2xl mx-auto relative">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input
              type="text"
              placeholder={t['ui.search_placeholder'] || "Search for a tool (e.g., 'Compress PDF', 'Resize')"}
              className={cn(
                "w-full rounded-full pl-12 pr-12 focus-visible:ring-blue-500 transition-all shadow-md",
                hasQuery ? "h-14 text-lg shadow-lg" : "h-12 text-base"
              )}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {hasQuery && filtered.length > 0 && (
            <p className="text-sm text-slate-500 mt-3 animate-in fade-in text-center">
              {t['ui.found_results_in'] ? t['ui.found_results_in'].replace('{count}', String(filtered.length)) : `Found results in ${filtered.length} categories`}
            </p>
          )}
        </div>
      </div>

      {hasQuery ? (
        // Search Results View
        <div className="container mx-auto px-4 pb-24">
          <main className="space-y-16">
            {filtered.length > 0 ? (
              filtered.map((category) => (
                <section key={category.id} id={category.id} className="scroll-mt-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <h2 className="text-2xl font-bold tracking-tight mb-8 flex items-center text-foreground border-b pb-4">
                    {category.icon ? (
                      <category.icon className="w-6 h-6 mr-3 text-blue-600" />
                    ) : (
                      <Code className="w-6 h-6 mr-3 text-blue-600" />
                    )}
                    {category.nameKey ? (t[category.nameKey] || category.name) : category.name}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {category.tools.map((tool) => (
                      <Link href={tool.href} key={tool.name} className="group block h-full">
                        <Card className="h-full shadow-sm hover:shadow-xl hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 rounded-xl overflow-hidden border-slate-200">
                          <CardHeader className="pb-3 pt-6 px-6">
                            <div className="flex items-start justify-between mb-4">
                              <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-xl group-hover:bg-blue-600 transition-colors duration-300 text-blue-600 group-hover:text-white">
                                {tool.icon ? (
                                  <tool.icon className="w-8 h-8 transition-colors" />
                                ) : (
                                  <Code className="w-8 h-8 transition-colors" />
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                {(tool as any).isNew && <ToolBadge>New</ToolBadge>}
                                {(tool as any).isPremium && <PremiumBadge />}
                              </div>
                            </div>
                            <CardTitle className="text-xl font-bold text-foreground group-hover:text-blue-600 transition-colors line-clamp-1">
                              {(tool as any).nameKey ? (t[(tool as any).nameKey] || tool.name) : tool.name}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="px-6 pb-6">
                            <CardDescription className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                              {(tool as any).descriptionKey
                                ? (t[(tool as any).descriptionKey] || (tool as any).description || "Process your files efficiently.")
                                : (tool as any).description || "Process your files efficiently."}
                            </CardDescription>
                            <div className="mt-4 flex items-center text-xs font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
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
              // Empty State
              <div className="text-center py-20 animate-in fade-in zoom-in-95 duration-300">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-slate-100 dark:bg-slate-800 mb-6">
                  <Search className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-3">{t['noToolsFoundTitle'] || 'No tools found'}</h3>
                <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
                  {t['noToolsFoundDescription'] || `We couldn't find any tools matching "${query}". Try searching for keywords like "PDF", "Image", or "Convert".`}
                </p>
                <div className="flex justify-center gap-4">
                  <button
                    onClick={() => setQuery("")}
                    className="px-6 py-2.5 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors shadow-lg hover:shadow-blue-500/30"
                  >
                    {t['clearSearch'] || 'Clear Search'}
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      ) : (
        // Landing View (Grid, Why, Brand)
        <>
          <ToolsGrid />
          <WhyFilezen />
          <BrandMoment />
        </>
      )}
    </div>
  );
}