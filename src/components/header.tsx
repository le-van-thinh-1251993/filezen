import Link from "next/link";
import { Code, Menu, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";

export function Header() {
  return (
    // Sửa bg-white -> bg-background/95: Nền tự đổi màu (có chút trong suốt)
    // Sửa border-slate-200 -> border-border: Viền tự đổi màu tối đi
    <header className="sticky top-0 z-[100] w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm transition-colors duration-300">
      <div className="container flex h-20 items-center justify-between px-4 md:px-8">
        
        {/* --- PHẦN 1: LOGO --- */}
        <a 
          href="/" 
          className="mr-8 flex items-center space-x-3 transition-opacity hover:opacity-80"
        >
          <Code className="h-9 w-9 text-blue-600" /> 
          {/* Sửa text-slate-900 -> text-foreground: Chữ tự động trắng/đen */}
          <span className="text-2xl font-black tracking-tighter text-foreground">
            MultiTool
          </span>
        </a>

        {/* --- PHẦN 2: MENU NGANG (Desktop) --- */}
        {/* Sửa text-slate-600 -> text-muted-foreground: Màu chữ phụ tự động đổi */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-bold text-muted-foreground">
          <Link href="/tools/pdf/merge-pdf" className="hover:text-blue-600 transition-colors uppercase tracking-wide">
            Merge PDF
          </Link>
          <Link href="/tools/pdf/split-pdf" className="hover:text-blue-600 transition-colors uppercase tracking-wide">
            Split PDF
          </Link>
          <Link href="/tools/pdf/compress-pdf" className="hover:text-blue-600 transition-colors uppercase tracking-wide">
            Compress PDF
          </Link>
        </nav>

        {/* --- PHẦN 3: ACTIONS (Phải) --- */}
        <div className="flex items-center gap-2 md:gap-3">
          
          {/* Nút Gạt Dark Mode */}
          <ModeToggle />

          {/* Nhóm nút Login/Signup */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Button variant="ghost" đã tự động xử lý hover:bg-accent rất đẹp */}
            {/* Chỉ cần đảm bảo không hardcode màu text */}
            <Button variant="ghost" className="h-12 px-5 text-base font-bold hover:text-blue-600 rounded-lg transition-colors">
              Login
            </Button>
            <Button className="h-12 px-5 bg-blue-600 hover:bg-red-700 text-white text-base font-bold rounded-lg shadow-md transition-all active:scale-95">
              Sign up
            </Button>
          </div>

          {/* Nút "..." (More) */}
          {/* Sử dụng variant="ghost" hoặc "outline" để tự động ăn theo theme */}
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-lg">
            <MoreHorizontal className="h-7 w-7" />
          </Button>

          {/* Nút Hamburger (Mobile) */}
          <Button variant="ghost" size="icon" className="lg:hidden h-12 w-12 rounded-lg">
            <Menu className="h-8 w-8" />
          </Button>
        </div>

      </div>
    </header>
  );
}