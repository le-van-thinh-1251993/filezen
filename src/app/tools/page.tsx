"use client";

import { useState, useMemo } from "react";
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

  // Logic lọc dữ liệu (giữ nguyên logic tốt nhất)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return toolCategories;

    return toolCategories
      .map((cat) => {
        const isCategoryMatch = cat.name.toLowerCase().includes(q);
        const tools = (cat.tools || []).filter((t) => {
          const nameMatch = (t.name || "").toLowerCase().includes(q);
          const descMatch = (t.description || "").toLowerCase().includes(q);
          return isCategoryMatch || nameMatch || descMatch;
        });
        return { ...cat, tools };
      })
      .filter((cat) => (cat.tools || []).length > 0);
  }, [query]);

  return (
    <div className="container mx-auto px-4 py-12">
      {/* --- HEADER & SEARCH (Đồng bộ style với Trang chủ) --- */}
      <div className="mb-16 text-center">
        <h1 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground mb-6">
          All Tools
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
          Search and browse our complete collection of PDF, Image, and Text utilities.
        </p>

        <div className="max-w-lg mx-auto relative">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search tools (e.g. 'Merge', 'Resize')..."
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
              Found results in {filtered.length} categories
            </p>
          )}
        </div>
      </div>

      {/* --- DANH SÁCH TOOL --- */}
      <main className="space-y-20">
        {filtered.length > 0 ? (
          filtered.map((category) => (
            <section key={category.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Tiêu đề Category */}
              <div className="flex items-center gap-3 mb-8 border-b pb-4 border-border">
                {category.icon ? (
                  <category.icon className="w-8 h-8 text-foreground" />
                ) : (
                  <Code className="w-8 h-8 text-blue-600" />
                )}
                <h2 className="text-3xl font-bold tracking-tight text-foreground">
                  {category.name}
                </h2>
              </div>

              {/* Grid Tools */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {category.tools.map((tool) => (
                  <Link key={tool.href} href={tool.href} className="group block h-full">
                    <Card className="h-full shadow-sm hover:shadow-xl hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 rounded-xl overflow-hidden bg-card border-border">
                      <CardHeader className="pb-3 pt-8 px-6">
                        <div className="flex items-start justify-between mb-6">
                          {/* Icon với nền xanh (giống trang chủ) */}
                          <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-2xl group-hover:bg-blue-600 transition-colors duration-300 text-blue-600 group-hover:text-white">
                            {tool.icon ? (
                              <tool.icon className="w-8 h-8 transition-colors" />
                            ) : (
                              <Code className="w-8 h-8 transition-colors" />
                            )}
                          </div>
                          
                          {/* Badges */}
                          <div className="flex flex-col items-end gap-2">
                            {(tool as any).isNew && <ToolBadge>New</ToolBadge>}
                            {(tool as any).isPremium && <PremiumBadge />}
                          </div>
                        </div>

                        <CardTitle className="text-xl font-bold text-foreground group-hover:text-blue-600 transition-colors">
                          {tool.name}
                        </CardTitle>
                      </CardHeader>

                      <CardContent className="px-6 pb-8">
                        <CardDescription className="text-sm text-muted-foreground line-clamp-3 leading-relaxed mb-4">
                          {(tool as any).description ||
                            "Process your files efficiently with our specialized tool."}
                        </CardDescription>

                        <div className="flex items-center text-sm font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                          Use Tool <ArrowRight className="ml-2 w-4 h-4" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          ))
        ) : (
          // Giao diện khi không tìm thấy
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-6">
              <Search className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-2">No tools found</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              We couldn't find any tools matching "{query}".
            </p>
            <button 
              onClick={() => setQuery("")}
              className="mt-6 text-blue-600 hover:underline font-medium"
            >
              Clear Search
            </button>
          </div>
        )}
      </main>
    </div>
  );
}