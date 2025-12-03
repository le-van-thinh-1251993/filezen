import Link from "next/link";
import { Code, Menu, MoreHorizontal } from "lucide-react"; // 1. Import icon MoreHorizontal
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="sticky top-0 z-[100] w-full border-b border-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 shadow-sm">
      <div className="container flex h-16 items-center justify-between px-4 md:px-8">
        
        {/* --- PHẦN 1: LOGO --- */}
        <a 
          href="/" 
          className="mr-8 flex items-center space-x-2 transition-opacity hover:opacity-80"
        >
          <Code className="h-8 w-8 text-red-600" /> 
          <span className="text-xl font-black tracking-tighter text-foreground">
            MultiTool
          </span>
        </a>

        {/* --- PHẦN 2: MENU NGANG (Desktop) --- */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-bold text-gray-700">
          <Link href="/tools/merge-pdf" className="hover:text-red-600 transition-colors uppercase">
            Merge PDF
          </Link>
          <Link href="/tools/split-pdf" className="hover:text-red-600 transition-colors uppercase">
            Split PDF
          </Link>
          <Link href="/tools/compress-pdf" className="hover:text-red-600 transition-colors uppercase">
            Compress PDF
          </Link>
          
          <div className="group relative cursor-pointer hover:text-red-600 transition-colors uppercase flex items-center">
            Convert PDF
            <svg className="ml-1 w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </div>
        </nav>

        {/* --- PHẦN 3: ACTIONS (Phải) --- */}
        <div className="flex items-center gap-2"> {/* Giảm gap xuống 2 cho gọn */}
          
          {/* Nhóm nút Login/Signup (Ẩn trên mobile nếu muốn gọn) */}
          <div className="hidden sm:flex items-center gap-2">
            <Button variant="ghost" className="text-sm font-semibold text-gray-700 hover:text-red-600 hover:bg-transparent">
              Login
            </Button>
            <Button className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-md">
              Sign up
            </Button>
          </div>

          {/* --- NÚT ... (MORE) MỚI THÊM --- */}
          <Button variant="ghost" size="icon" className="text-gray-700 hover:bg-gray-100 rounded-full">
            <MoreHorizontal className="h-6 w-6" />
          </Button>
          {/* ----------------------------- */}

          {/* Nút Hamburger (Chỉ hiện trên Mobile) */}
          <Button variant="ghost" size="icon" className="md:hidden text-gray-700">
            <Menu className="h-6 w-6" />
          </Button>
        </div>

      </div>
    </header>
  );
}