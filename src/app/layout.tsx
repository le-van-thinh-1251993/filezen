import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Header } from "@/components/header";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider"; // 1. IMPORT CÁI NÀY

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Multi-Tool Online",
  description: "A collection of free online tools for PDF, images, text, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased transition-colors duration-300",
          inter.variable
        )}
        suppressHydrationWarning
      >
        {/* 2. BỌC TOÀN BỘ NỘI DUNG TRONG THEME PROVIDER */}
        <ThemeProvider
          attribute="class"
          defaultTheme="light"     // Mặc định là sáng
          enableSystem={false}     // Tắt chế độ theo hệ thống để nút gạt hoạt động thủ công
          disableTransitionOnChange
        >
          <div className="relative flex min-h-screen flex-col bg-background">
            <Header />
            <main className="flex-1">{children}</main>
          </div>
          <Toaster richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}