// src/app/tools/page.tsx
"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { toolCategories } from "@/lib/tools-data";
import { PremiumBadge, ToolBadge } from "@/components/ui/badges";

export default function Home() {
  const [query, setQuery] = useState("");

  // --------------------------------------------
  //   SEARCH FIXED VERSION – full working logic
  // --------------------------------------------
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return toolCategories;

    return toolCategories
      .map((cat) => {
        const tools = (cat.tools || []).filter((t) => {
          const name = (t.name || "").toLowerCase();
          return name.includes(q);
        });

        return tools.length > 0 ? { ...cat, tools } : null;
      })
      .filter(Boolean);
  }, [query]);

  // --------------------------------------------

  return (
    <div className="container mx-auto px-4 py-12">
      {/* SEARCH BAR */}
      <div className="mb-6">
        <Input
          placeholder="Tìm tool theo tên (ví dụ: 'pdf')"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <main className="space-y-10">
        {filtered.map((category: any) => (
          <section key={category.id}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold">{category.name}</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.tools.map((tool: any) => (
                <Link key={tool.href} href={tool.href}>
                  <Card className="group hover:shadow-xl transition-shadow cursor-pointer">
                    <CardHeader className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {tool.icon && <tool.icon className="w-8 h-8" />}

                          {tool.badge && (
                            <ToolBadge>{tool.badge}</ToolBadge>
                          )}
                        </div>

                        {tool.isPremium && <PremiumBadge />}
                      </div>

                      <CardTitle className="text-2xl font-bold text-slate-900 group-hover:text-red-600 transition-colors mt-4">
                        {tool.name}
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="px-6 pb-8">
                      <CardDescription className="text-base text-slate-500 line-clamp-3 leading-relaxed">
                        {tool.description ||
                          "Process your files efficiently with our specialized tool."}
                      </CardDescription>

                      <div className="mt-6 flex items-center text-sm font-medium text-slate-700 group-hover:text-red-600 transition-all transform translate-y-2 group-hover:translate-y-0">
                        Use Tool <ArrowRight className="ml-2 w-5 h-5" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
