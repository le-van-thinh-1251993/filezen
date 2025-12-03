import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, Lock } from "lucide-react"; // Import icon
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// --- QUAN TRỌNG: Import dữ liệu từ file bạn đã sửa ---
import { toolCategories } from "@/lib/tools-data"; 
// ----------------------------------------------------

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-12">
      <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-gray-900 mb-6">
          The Only Online Toolkit You'll Ever <br className="hidden md:block" />
          <span className="text-red-600">Need</span>
        </h1>
        <p className="mt-4 text-xl text-gray-600 max-w-2xl mx-auto">
          Compress, convert, and edit your files with our comprehensive suite of online tools. Fast, free, and secure.
        </p>
        <div className="mt-8 max-w-md mx-auto">
          <Input
            type="search"
            placeholder="Search for a tool (e.g., 'Compress PDF')"
            className="w-full h-12 text-lg shadow-sm border-gray-300"
          />
        </div>
      </header>

      <main>
        {/* Lặp qua danh sách Categories từ file tools-data.ts */}
        {toolCategories.map((category) => (
          <section key={category.id} id={category.id} className="mb-20 scroll-mt-24">
            <h2 className="text-3xl font-bold tracking-tight mb-8 flex items-center text-gray-800">
              <category.icon className="w-8 h-8 mr-3 text-red-600" />
              {category.name}
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {category.tools.map((tool) => (
                <Link href={tool.href} key={tool.name} className="group">
                  <Card className="h-full hover:shadow-xl transition-all duration-300 border-gray-200 hover:border-red-200 hover:-translate-y-1">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-red-50 rounded-xl group-hover:bg-red-600 transition-colors duration-300">
                          {/* Render icon động từ dữ liệu */}
                          <tool.icon className="w-6 h-6 text-red-600 group-hover:text-white transition-colors" />
                        </div>
                        {tool.isPremium && <Lock className="w-4 h-4 text-yellow-500" />}
                      </div>
                      <CardTitle className="text-xl font-bold text-gray-900 group-hover:text-red-600 transition-colors">
                        {tool.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-base line-clamp-2">
                        {/* Nếu trong tools-data có description thì hiện, không thì hiện mặc định */}
                        {(tool as any).description || "Process your files efficiently with our specialized tool."}
                      </CardDescription>
                      <div className="mt-4 flex items-center text-sm font-semibold text-red-600 opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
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