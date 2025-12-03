import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, Lock, Code } from "lucide-react"; // Import thêm icon Code dự phòng
import Link from "next/link";
import { Input } from "@/components/ui/input";

// --- QUAN TRỌNG: Import dữ liệu từ file bạn đã sửa link ---
// Đảm bảo bạn đã có file src/lib/tools-data.ts
import { toolCategories } from "@/lib/tools-data"; 
// ----------------------------------------------------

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
        {/* Lặp qua danh sách Categories từ file tools-data.ts */}
        {toolCategories.map((category) => (
          <section key={category.id} id={category.id} className="scroll-mt-24">
            <h2 className="text-3xl font-bold tracking-tight mb-8 flex items-center text-slate-800">
              {/* Kiểm tra nếu có icon thì hiển thị, không thì dùng icon mặc định */}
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
                    <CardHeader className="pb-3 pt-6 px-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-red-50 rounded-xl group-hover:bg-red-600 transition-colors duration-300">
                          {/* Render icon động */}
                          {tool.icon ? (
                            <tool.icon className="w-6 h-6 text-red-600 group-hover:text-white transition-colors" />
                          ) : (
                            <Code className="w-6 h-6 text-red-600 group-hover:text-white transition-colors" />
                          )}
                        </div>
                        {tool.isPremium && <Lock className="w-4 h-4 text-yellow-500" />}
                      </div>
                      <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-red-600 transition-colors">
                        {tool.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-6 pb-6">
                      <CardDescription className="text-base text-slate-500 line-clamp-2 leading-relaxed">
                        {/* Ép kiểu any để tránh lỗi TS nếu thiếu field description */}
                        {(tool as any).description || "Process your files efficiently with our specialized tool."}
                      </CardDescription>
                      <div className="mt-4 flex items-center text-sm font-bold text-red-600 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                        Use Tool <ArrowRight className="ml-1 w-4 h-4" />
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