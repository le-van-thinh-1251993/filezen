// src/components/header.tsx
"use client";

import Link from "next/link";
import { useState } from "react";
import { Code, Menu, Settings, ChevronRight, Home } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { toolCategories } from "@/lib/tools-data";
import { PremiumBadge, ToolBadge } from "@/components/ui/badges";
import { PdfIcon } from "./custom-icons";
import { useLanguage } from "@/components/language-context";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-[100] w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm transition-colors duration-300">
      <div className="container flex h-20 items-center px-4 md:px-8 relative justify-between">
        
        {/* --- 1. TRÁI: MENU 3 GẠCH (HOVER MENU) --- */}
        <div className="flex items-center gap-4">
          <HoverCard open={isMenuOpen} onOpenChange={setIsMenuOpen} openDelay={0} closeDelay={200}>
            {/* SỬA: Xóa div wrapper, đặt trực tiếp trên button */}
            <HoverCardTrigger asChild>
              <button 
                className="flex items-center justify-center h-12 w-12 rounded-xl hover:bg-accent text-foreground transition-colors cursor-pointer outline-none"
                onClick={() => setIsMenuOpen(!isMenuOpen)} // Thêm onClick
              >
                <Menu className="h-8 w-8" strokeWidth={2.5} />
                <span className="sr-only">Open menu</span>
              </button>
            </HoverCardTrigger>

            <HoverCardContent 
              side="bottom" 
              align="start" 
              className="w-[320px] p-0 border-border shadow-xl rounded-xl overflow-visible z-[50]"
              sideOffset={0}
            >
              <div className="p-6 pb-2 border-b border-border bg-background rounded-t-xl">
                <div className="flex items-center gap-3 text-2xl font-black text-blue-600 select-none">
                  <img src="/logo.svg" className="h-12 w-12" alt="Awesome Logo" /> Awesome!
                </div>
              </div>

              {/* Danh sách nhóm */}
              <div className="flex flex-col p-2 bg-background rounded-b-xl">
                {toolCategories.map((category) => {
                  const IconToUse = category.name === "PDF Tools" 
                    ? PdfIcon 
                    : category.icon;

                  return (
                    <HoverCard key={category.id} openDelay={0} closeDelay={100}>
                      <HoverCardTrigger asChild>
                        <Link 
                          href="#"
                          className="flex items-center justify-between px-4 py-3.5 text-base font-bold text-foreground hover:bg-accent hover:text-blue-600 rounded-xl cursor-pointer transition-all group w-full relative"
                        >
                          <div className="flex items-center gap-3">
                            {IconToUse && (
                              <IconToUse className="h-5 w-5 text-muted-foreground group-hover:text-blue-600" />
                            )}
                              {category.nameKey ? (t[category.nameKey] || category.name) : category.name}
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-blue-600" />
                        </Link>
                      </HoverCardTrigger>

                      {/* Menu con */}
                      <HoverCardContent 
                        side="right" 
                        align="start" 
                        className="w-[280px] p-2 ml-1 shadow-2xl border-border bg-popover rounded-xl z-[60]"
                        sideOffset={14}
                      >
                        <div className="grid gap-1">
                          <div className="px-3 py-2 text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 border-b border-border/50 select-none">
                            {category.nameKey ? (t[category.nameKey] || category.name) : category.name}
                          </div>
                          
                            {category.tools.map((tool) => (
                            <Link
                              key={tool.name}
                              href={tool.href} 
                              onClick={() => setIsMenuOpen(false)}
                              className="group flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium text-foreground hover:bg-accent rounded-lg transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                {tool.icon ? (
                                  <tool.icon className="h-4 w-4 text-primary" />
                                ) : (
                                  <Code className="h-4 w-4 text-primary" />
                                )}
                                <span className="group-hover:text-primary">{(tool as any).nameKey ? (t[(tool as any).nameKey] || tool.name) : tool.name}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                {(((tool as any).badge) || ((tool as any).isNew)) && (
                                  <ToolBadge>{(tool as any).badge || (t['ui.new'] || "New")}</ToolBadge>
                                )}
                                {(tool as any).isPremium && <PremiumBadge />}
                              </div>
                            </Link>
                          ))}
                        </div>
                      </HoverCardContent>
                    </HoverCard>
                  );
                })}
              </div>

              {/* --- HOME LINK --- */}
              <div className="border-t border-border p-2 bg-muted/20 rounded-b-xl">
                <Link href="/" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-background rounded-lg transition-colors">
                  <Home className="h-5 w-5 text-blue-600" />
                  {t['home'] || 'Home'}
                </Link>
              </div>

            </HoverCardContent>
          </HoverCard>
        </div>

        {/* GIỮA: LOGO */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <Link href="/" className="flex items-center space-x-2 transition-opacity hover:opacity-80 pointer-events-auto">
            <img src="/logo.svg" className="h-9 w-9" alt="Awesome Logo" />
            <span className="text-2xl font-black tracking-tighter text-foreground hidden sm:inline-block">
              Awesome!
            </span>
          </Link>
        </div>

        {/* PHẢI */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* NÚT DARK/LIGHT MODE - ĐÃ THÊM */}
          <ModeToggle />
          
          <div className="hidden sm:flex items-center gap-3">
            <Button variant="ghost" className="h-11 px-5 text-base font-bold text-foreground hover:text-blue-600 hover:bg-accent rounded-lg">
              {t['login'] || 'Login'}
            </Button>
            <Button className="h-11 px-6 bg-blue-600 hover:bg-blue-700 text-white text-base font-bold rounded-lg shadow-md transition-all active:scale-95">
              {t['signup'] || 'Sign up'}
            </Button>
          </div>
          
          <Link href="/settings">
            <Button variant="ghost" size="icon" className="h-11 w-11 rounded-lg hover:bg-accent text-foreground">
                <Settings className="h-6 w-6" />
                <span className="sr-only">Settings</span>
            </Button>
          </Link>
        </div>

      </div>
    </header>
  );
}