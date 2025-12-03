import Link from "next/link";
import { Code, Menu, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="sticky top-0 z-[100] w-full border-b border-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 shadow-sm">
      <div className="container flex h-20 items-center justify-between px-4 md:px-8">
        {/* Tăng chiều cao header lên h-20 cho thoáng */}
        
        {/* --- PHẦN 1: LOGO --- */}
        <a 
          href="/" 
          className="mr-8 flex items-center space-x-3 transition-opacity hover:opacity-80"
        >
          <Code className="h-9 w-9 text-red-600" /> 
          <span className="text-2xl font-black tracking-tighter text-foreground">
            MultiTool
          </span>
        </a>

        {/* --- PHẦN 2: MENU NGANG (Desktop) --- */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-bold text-gray-600">
          <Link href="/tools/pdf/merge-pdf" className="hover:text-red-600 transition-colors uppercase tracking-wide">
            Merge PDF
          </Link>
          <Link href="/tools/pdf/split-pdf" className="hover:text-red-600 transition-colors uppercase tracking-wide">
            Split PDF
          </Link>
          <Link href="/tools/pdf/compress-pdf" className="hover:text-red-600 transition-colors uppercase tracking-wide">
            Compress PDF
          </Link>
          
          <div className="group relative cursor-pointer hover:text-red-600 transition-colors uppercase tracking-wide flex items-center">
            Convert PDF
            <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </div>
        </nav>

        {/* --- PHẦN 3: ACTIONS (Phải) --- */}
        <div className="flex items-center gap-3">
          
          <div className="hidden sm:flex items-center gap-3">
            <Button variant="ghost" className="h-12 px-6 text-base font-bold text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg">
              Login
            </Button>
            <Button className="h-12 px-6 bg-red-600 hover:bg-red-700 text-white text-base font-bold rounded-lg shadow-md transition-all active:scale-95">
              Sign up
            </Button>
          </div>

          {/* --- NÚT ... (MORE) TO VÀ VUÔNG --- */}
          <Button variant="ghost" className="h-12 w-12 p-0 text-gray-700 bg-gray-100 hover:bg-gray-200 hover:text-black rounded-lg">
            <MoreHorizontal className="h-7 w-7" /> {/* Icon to hơn chút */}
          </Button>
          {/* ---------------------------------- */}

          {/* Nút Hamburger cho Mobile */}
          <Button variant="ghost" className="lg:hidden h-12 w-12 p-0 text-gray-700 hover:bg-gray-100 rounded-lg">
            <Menu className="h-8 w-8" />
          </Button>
        </div>

      </div>
    </header>
  );
}