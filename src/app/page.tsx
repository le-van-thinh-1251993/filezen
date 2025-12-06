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
import { PremiumBadge, ToolBadge } from "@/components/ui/badges";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { toolCategories } from "@/lib/tools-data";

export default function Home() {
  const [query, setQuery] = useState("");

  // Logic tìm kiếm: Lọc danh mục và công cụ dựa trên từ khóa
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return toolCategories;

    return toolCategories
      .map((cat) => {
        // Kiểm tra tên danh mục
        const isCategoryMatch = cat.name.toLowerCase().includes(q);

        // Lọc các công cụ bên trong
        const tools = (cat.tools || []).filter((t) => {
          const nameMatch = (t.name || "").toLowerCase().includes(q);
          const descMatch = (t.description || "").toLowerCase().includes(q);
          return isCategoryMatch || nameMatch || descMatch;
        });

        return { ...cat, tools };
      })
      .filter((cat) => (cat.tools || []).length > 0); // Chỉ hiện danh mục có tool
  }, [query]);

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="text-center mb-16">
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-foreground mb-6">
          Every tool you need to work with files
        </h1>
        <p className="mt-4 text-xl text-muted-foreground max-w-2xl mx-auto font-medium">
          Compress, convert, and edit your PDFs and Images with our comprehensive suite of online tools.
        </p>
        
        {/* KHUNG TÌM KIẾM ĐÃ NÂNG CẤP */}
        <div className="mt-10 max-w-lg mx-auto relative">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search for a tool (e.g., 'Compress PDF', 'Resize')"
              className="w-full h-14 text-lg shadow-lg rounded-full pl-12 pr-12 focus-visible:ring-blue-500 transition-all"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent p-1"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
          {/* Hiển thị số lượng kết quả nếu đang tìm kiếm */}
          {query && filtered.length > 0 && (
            <p className="text-sm text-slate-500 mt-3 animate-in fade-in">
              Found results in {filtered.length} categories
            </p>
          )}
        </div>
      </header>

      <main className="space-y-24">
        {filtered.length > 0 ? (
          filtered.map((category) => (
            <section key={category.id} id={category.id} className="scroll-mt-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-3xl font-bold tracking-tight mb-8 flex items-center text-foreground">
                {/* Icon tiêu đề màu xanh */}
                {category.icon ? (
                  <category.icon className="w-8 h-8 mr-3" />
                ) : (
                  <Code className="w-8 h-8 mr-3 text-blue-600" />
                )}
                {category.name}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {category.tools.map((tool) => (
                  <Link href={tool.href} key={tool.name} className="group block h-full">
                    <Card className="h-full shadow-sm hover:shadow-xl hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 rounded-xl overflow-hidden border-slate-200">
                      <CardHeader className="pb-3 pt-8 px-6">
                        <div className="flex items-start justify-between mb-6">
                          {/* --- NỀN VÀ ICON MÀU XANH --- */}
                          <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-2xl group-hover:bg-blue-600 transition-colors duration-300 text-blue-600 group-hover:text-white">
                            {tool.icon ? (
                              <tool.icon className="w-10 h-10 transition-colors" />
                            ) : (
                              <Code className="w-10 h-10 transition-colors" />
                            )}
                          </div>

                          {/* --- VÙNG CHỨA BADGE (NEW & PREMIUM) --- */}
                          <div className="flex items-center gap-2">
                             {/* Ép kiểu any tạm thời để tránh lỗi TS nếu property chưa khai báo trong type */}
                            {(tool as any).isNew && <ToolBadge>New</ToolBadge>}
                            {(tool as any).isPremium && <PremiumBadge />}
                          </div>
                        </div>
                        <CardTitle className="text-2xl font-bold text-foreground group-hover:text-blue-600 transition-colors">
                          {tool.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="px-6 pb-8">
                        <CardDescription className="text-base text-muted-foreground line-clamp-3 leading-relaxed">
                          {(tool as any).description || "Process your files efficiently with our specialized tool."}
                        </CardDescription>
                        <div className="mt-6 flex items-center text-sm font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                          Use Tool <ArrowRight className="ml-2 w-5 h-5" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          ))
        ) : (
          // Giao diện khi không tìm thấy kết quả
          <div className="text-center py-10">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-100 mb-6">
              <Search className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">No tools found</h3>
            <p className="text-slate-500 max-w-md mx-auto">
              We couldn't find any tools matching "{query}". Try searching for keywords like "PDF", "Image", or "Convert".
            </p>
            <button 
              onClick={() => setQuery("")}
              className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors"
            >
              Clear Search
            </button>
          </div>
        )}
      </main>
    </div>
  );
}