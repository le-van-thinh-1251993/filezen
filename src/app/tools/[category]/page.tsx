import { toolCategories } from "@/lib/tools-data";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ArrowRight, Lock } from "lucide-react";

export default function CategoryPage({ params }: { params: { category: string } }) {
  // Tìm nhóm tương ứng với URL (ví dụ: pdf-tools)
  const categoryData = toolCategories.find(c => c.id === params.category || c.id === params.category + "-tools");

  if (!categoryData) return notFound();

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-black mb-8 flex items-center gap-3">
        <categoryData.icon className="h-10 w-10 text-blue-600" />
        {categoryData.name}
      </h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categoryData.tools.map((tool) => (
          <Link href={tool.href} key={tool.name} className="group">
             <Card className="h-full hover:shadow-lg transition-all hover:border-blue-200">
                <CardHeader>
                    <CardTitle className="text-xl group-hover:text-blue-600 flex justify-between">
                        {tool.name}
                        {tool.isPremium && <Lock className="w-4 h-4 text-yellow-500"/>}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <CardDescription>{(tool as any).description}</CardDescription>
                </CardContent>
             </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}