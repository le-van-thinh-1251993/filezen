"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { ALL_TOOLS } from "@/lib/config";
import { ToolCard } from "@/components/tool-card";
import { ToolCategory } from "@/lib/types";

const CATEGORIES: ToolCategory[] = ["PDF", "Image", "Text", "Templates"];

export default function HomePage() {
  // For MVP, we'll just feature the first few tools as "popular"
  const popularTools = ALL_TOOLS.slice(0, 4);

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <section className="text-center max-w-3xl mx-auto">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
          The Only Online Toolkit You'll Ever Need
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Compress, convert, and edit your files with our comprehensive suite of online tools. Fast, free, and secure.
        </p>
        <div className="mt-8 max-w-lg mx-auto relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search for a tool (e.g., 'Compress PDF')"
            className="w-full pl-10 h-12 text-base"
          />
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-bold tracking-tight text-center">Popular Tools</h2>
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      {CATEGORIES.map((category) => {
        const tools = ALL_TOOLS.filter((tool) => tool.category === category);
        if (tools.length === 0) return null;

        return (
          <section key={category} className="mt-16">
            <h2 className="text-2xl font-bold tracking-tight text-center">
              {category} Tools
            </h2>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {tools.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}