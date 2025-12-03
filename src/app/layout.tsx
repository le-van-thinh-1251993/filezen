import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Header } from "@/components/header";
import { Toaster } from "@/components/ui/sonner";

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
      {/* Adding suppressHydrationWarning to the body tag is a common fix for issues
          caused by browser extensions modifying the DOM. */}
      <body className={cn("min-h-screen bg-background font-sans antialiased", inter.variable)} suppressHydrationWarning>
        <Header />
        <main className="flex-1">{children}</main>
        <Toaster richColors />
      </body>
    </html>
  );
}