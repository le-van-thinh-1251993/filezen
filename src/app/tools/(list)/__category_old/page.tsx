import { toolCategories } from "@/lib/tools-data";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Code } from "lucide-react";
import { DynamicBreadcrumb } from "@/components/dynamic-breadcrumb";
import { PremiumBadge, ToolBadge } from "@/components/ui/badges";

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;

  // Chỉ xử lý các category đơn giản, không có "/"
  // Nếu có "/" trong category → return null để Next.js dùng static route
  if (category.includes('/')) {
    return null;
  }

  // Normalize slug
  const baseSlug = category.replace(/s$/, '');

  // Tìm category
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
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categoryData.tools.map((tool) => (
          <Link href={tool.href} key={`${categoryData.id}-${tool.name}`} className="group">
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