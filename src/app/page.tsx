import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, Code, Crown } from "lucide-react"; // 1. Đã xóa Lock, thêm Crown
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { toolCategories } from "@/lib/tools-data"; 

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-12">
      <header className="text-center mb-16">
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-slate-900 mb-6">
          Every tool you need to work with files
        </h1>
        <p className="mt-4 text-xl text-slate-600 max-w-2xl mx-auto font-medium">
          Compress, convert, and edit your PDFs and Images with our comprehensive suite of online tools.
        </p>
        <div className="mt-10 max-w-lg mx-auto">
          <Input
            type="search"
            placeholder="Search for a tool (e.g., 'Compress PDF')"
            className="w-full h-14 text-lg shadow-lg border-slate-200 rounded-full px-6 focus-visible:ring-red-500"
          />
        </div>
      </header>

      <main className="space-y-24">
        {toolCategories.map((category) => (
          <section key={category.id} id={category.id} className="scroll-mt-24">
            <h2 className="text-3xl font-bold tracking-tight mb-8 flex items-center text-slate-800">
              {category.icon ? (
                <category.icon className="w-8 h-8 mr-3 text-red-600" />
              ) : (
                <Code className="w-8 h-8 mr-3 text-red-600" />
              )}
              {category.name}
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {category.tools.map((tool) => (
                <Link href={tool.href} key={tool.name} className="group block h-full">
                  <Card className="h-full border border-slate-200 shadow-sm hover:shadow-xl hover:border-red-200 hover:-translate-y-1 transition-all duration-300 rounded-xl overflow-hidden">
                    <CardHeader className="pb-3 pt-8 px-6">
                      <div className="flex items-start justify-between mb-6">
                        
                        {/* ICON TO VÀ ĐẸP HƠN */}
                        <div className="p-4 bg-red-50 rounded-2xl group-hover:bg-red-600 transition-colors duration-300">
                          {tool.icon ? (
                            <tool.icon className="w-10 h-10 text-red-600 group-hover:text-white transition-colors" />
                          ) : (
                            <Code className="w-10 h-10 text-red-600 group-hover:text-white transition-colors" />
                          )}
                        </div>

                        {/* 2. THAY KHÓA BẰNG HUY HIỆU PREMIUM */}
                        {tool.isPremium && (
                          <div className="flex items-center gap-1 bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full border border-yellow-200">
                            <Crown className="w-3 h-3 fill-yellow-700" />
                            <span className="text-[10px] font-bold uppercase tracking-wider">
                              Premium
                            </span>
                          </div>
                        )}
                        {/* ---------------------------------- */}

                      </div>
                      <CardTitle className="text-2xl font-bold text-slate-900 group-hover:text-red-600 transition-colors">
                        {tool.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-6 pb-8">
                      <CardDescription className="text-base text-slate-500 line-clamp-3 leading-relaxed">
                        {(tool as any).description || "Process your files efficiently with our specialized tool."}
                      </CardDescription>
                      <div className="mt-6 flex items-center text-sm font-bold text-red-600 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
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