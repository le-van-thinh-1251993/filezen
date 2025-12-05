import { toolCategories } from "@/lib/tools-data";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Code } from "lucide-react";
import { DynamicBreadcrumb } from "@/components/dynamic-breadcrumb";
import { PremiumBadge, ToolBadge } from "@/components/ui/badges";

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  // In newer Next.js versions, params can be a Promise. We need to await it.
  const { category } = await params;

  // Find the category data. This handles different URL slug patterns:
  // 1. Direct match (e.g., URL is /tools/pdf, category.id is 'pdf')
  // 2. Slug needs '-tools' appended (e.g., URL is /tools/word, category.id is 'word-tools')
  // 3. Slug already has '-tools' (e.g., URL is /tools/word-tools, category.id is 'word-tools')
  // We also handle plural slugs like 'words' by stripping the trailing 's'.
  // Normalize the slug by removing potential '-tools' suffix and plural 's'

  // Normalize the slug from the URL to get a base keyword (e.g., 'words' -> 'word').
  const baseSlug = category.replace(/s$/, '');

  // Find the category by checking if its ID matches the base slug or is a 'tools' variant.
  // This is a precise match, avoiding accidental inclusion of other categories.
  const categoryData = toolCategories.find(c => {
    return c.id === baseSlug || c.id === `${baseSlug}-tools`;
  });

  if (!categoryData) return notFound();

  return (
    <main className="container mx-auto px-4 py-8">
      <DynamicBreadcrumb />
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl flex items-center justify-center gap-3">
          <categoryData.icon className="h-10 w-10 text-red-600" />
          {categoryData.name}
        </h1>
        <p className="mt-3 max-w-md mx-auto text-base text-muted-foreground sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
          {(categoryData as any).description}
        </p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categoryData.tools.map((tool) => (
          <Link href={tool.href} key={tool.name} className="group">
            <Card className="relative h-full transition-all duration-300 border-slate-200 group-hover:border-red-200 group-hover:shadow-lg group-hover:-translate-y-1 flex flex-col rounded-xl">
              <CardHeader className="flex-grow p-6">
                <div className="p-4 bg-red-50 rounded-2xl group-hover:bg-red-600 transition-colors duration-300 w-fit mb-4">
                  {tool.icon ? (
                    <tool.icon className="w-10 h-10 text-red-600 group-hover:text-white transition-colors" />
                  ) : (
                    <Code className="w-10 h-10 text-red-600 group-hover:text-white transition-colors" />
                  )}
                </div>
                <div className="flex justify-between items-start mb-2">
                  <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-red-600">
                    {tool.name}
                  </CardTitle>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {(((tool as any).badge) || ((tool as any).isNew)) && (
                      <ToolBadge>{(tool as any).badge || 'New'}</ToolBadge>
                    )}
                    {tool.isPremium && <PremiumBadge />}
                  </div>
                </div>
                <CardDescription className="pt-2">{tool.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}