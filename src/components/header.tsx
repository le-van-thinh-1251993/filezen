// src/components/header.tsx
"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { Code, Menu, Settings, Home, ChevronDown, X, User, LogOut, Crown, Grid3x3 } from "lucide-react";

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

function AllToolsButton({ t }: { t: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside modal content
  useEffect(() => {
    if (isOpen) {
      const handleClickOutside = (e: MouseEvent | TouchEvent) => {
        const target = e.target as Node;
        const targetElement = target as Element;
        const isInMenu = menuRef.current?.contains(target);
        const button = document.querySelector('[data-all-tools-button]');
        const isInButton = button?.contains(target);
        if (menuRef.current && !isInMenu) {
          if (button && !isInButton) {
            setIsOpen(false);
          }
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("touchstart", handleClickOutside);
      };
    }
  }, [isOpen]);

  return (
    <>
      <div className="relative pointer-events-auto z-50">
        <button
          type="button"
          data-all-tools-button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsOpen(!isOpen);
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsOpen(!isOpen);
          }}
          className="flex items-center justify-center gap-1 px-3 py-2 text-sm font-bold text-foreground bg-transparent hover:bg-accent/60 rounded-lg transition-all active:scale-95 touch-manipulation min-h-[44px] min-w-[44px] h-11 w-auto sm:w-auto sm:h-auto cursor-pointer"
          style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}
        >
          <span className="whitespace-nowrap text-base font-extrabold">{t['ui.allTools'] || 'ALL TOOLS'}</span>
          <ChevronDown className="h-4 w-4 flex-shrink-0" />
        </button>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-[500] flex items-start justify-center px-3 sm:px-6 py-4 pointer-events-auto">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            onClick={() => setIsOpen(false)}
            onTouchStart={() => setIsOpen(false)}
          />
          <div
            ref={menuRef}
            className="relative w-full max-w-[640px] max-h-[calc(100vh-2rem)] sm:max-h-[90vh] bg-background border border-border rounded-xl shadow-2xl flex flex-col z-[510] pointer-events-auto mt-6 sm:mt-0"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border sticky top-0 bg-background z-10 flex-shrink-0">
              <h2 className="text-lg font-bold text-foreground">{t['ui.allTools'] || 'All Tools'}</h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-md hover:bg-accent touch-manipulation min-h-[44px] min-w-[44px]"
                style={{ touchAction: 'manipulation' }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 space-y-4 overflow-y-auto flex-1 pb-6" style={{ WebkitOverflowScrolling: 'touch' }}>
              {toolCategories.map((category) => {
                const IconToUse = category.name === "PDF Tools" ? PdfIcon : category.icon;
                return (
                  <div key={category.id} className="space-y-2">
                    <div className="flex items-center gap-2 px-2 py-2">
                      {IconToUse && <IconToUse className="h-5 w-5 text-muted-foreground flex-shrink-0" />}
                      <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
                        {category.nameKey ? (t[category.nameKey] || category.name) : category.name}
                      </h3>
                    </div>
                    <div className="space-y-1">
                      {category.tools.map((tool: any) => (
                        <Link
                          key={tool.name}
                          href={tool.href}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-accent rounded-lg transition-colors touch-manipulation min-h-[40px] cursor-pointer"
                          style={{ touchAction: 'manipulation' }}
                        >
                          {tool.icon ? (
                            <tool.icon className="h-5 w-5 text-primary flex-shrink-0" />
                          ) : (
                            <Code className="h-5 w-5 text-primary flex-shrink-0" />
                          )}
                          <span className="flex-1">{(tool as any).nameKey ? (t[(tool as any).nameKey] || tool.name) : tool.name}</span>
                          {(((tool as any).badge) || ((tool as any).isNew)) && (
                            <ToolBadge className="px-1.5 py-0.5 text-[10px]">{(tool as any).badge || (t['ui.new'] || 'New')}</ToolBadge>
                          )}
                          {(tool as any).isPremium && <PremiumBadge className="px-1.5 py-0.5 text-[10px]" />}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function MobileCategory({ category, IconToUse, t, setIsMobileMenuOpen }: any) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((s) => !s);
        }}
        className="w-full flex items-center justify-between px-1 py-0 text-sm font-bold text-foreground hover:bg-accent rounded-lg transition-all"
      >
        <div className="flex items-center gap-3">
          {IconToUse && <IconToUse className="h-6 w-6 text-muted-foreground" />}
          <span className="ml-2 text-sm">{category.nameKey ? (t[category.nameKey] || category.name) : category.name}</span>
        </div>
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="mt-2 pl-3 space-y-2">
          {category.tools.map((tool: any) => (
            <Link
              key={tool.name}
              href={tool.href}
              onClick={() => {
                setIsMobileMenuOpen(false);
                setOpen(false);
              }}
              className="flex flex-col gap-0 px-0 py-0.5 text-sm font-medium text-foreground hover:bg-accent rounded-lg transition-colors w-full"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1 flex-wrap">
                {tool.icon ? (
                  <tool.icon className="h-6 w-6 text-primary flex-shrink-0" />
                ) : (
                  <Code className="h-6 w-6 text-primary flex-shrink-0" />
                )}
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-sm text-foreground break-words whitespace-normal">{(tool as any).nameKey ? (t[(tool as any).nameKey] || tool.name) : tool.name}</span>
                  {(((tool as any).badge) || ((tool as any).isNew)) && (
                    <ToolBadge className="px-1.5 py-0.5 text-[10px]">{(tool as any).badge || (t['ui.new'] || 'New')}</ToolBadge>
                  )}
                  {(tool as any).isPremium && <PremiumBadge className="px-1.5 py-0.5 text-[10px]" />}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Header() {
  const [isDesktopMenuOpen, setIsDesktopMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [forceMobileMenu, setForceMobileMenu] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const widthQuery = window.matchMedia("(max-width: 1023px)");
    const touchQuery = window.matchMedia("(pointer: coarse)");
    const update = () => {
      const isMobileWidth = widthQuery.matches;
      const isTouch = touchQuery.matches || navigator.maxTouchPoints > 0;
      const shouldForceMobile = isMobileWidth || isTouch;
      setForceMobileMenu(shouldForceMobile);
    };
    update();
    widthQuery.addEventListener("change", update);
    touchQuery.addEventListener("change", update);
    return () => {
      widthQuery.removeEventListener("change", update);
      touchQuery.removeEventListener("change", update);
    };
  }, []);

  const desktopMenuVisibility = forceMobileMenu ? "hidden" : "hidden lg:block";
  const mobileMenuVisibility = forceMobileMenu ? "block" : "block lg:hidden";
  const mobileMenuHiddenOnDesktop = forceMobileMenu ? "" : "lg:hidden";

  return (
    <header className="sticky top-0 z-[100] w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm transition-colors duration-300">
      <div className="container flex h-20 items-center px-2 sm:px-4 md:px-8">
        
        {/* --- 1. TRÁI: MENU 3 GẠCH (HOVER MENU) - ẨN TRÊN MOBILE --- */}
        <div className="hidden lg:flex items-center gap-4 flex-shrink-0">
          <div className="flex items-center gap-4">
            {/* Desktop HoverCard (visible on lg+ when not forced to mobile) */}
            <div className={desktopMenuVisibility}>
              <HoverCard open={isDesktopMenuOpen} onOpenChange={setIsDesktopMenuOpen} openDelay={0} closeDelay={200}>
                <HoverCardTrigger asChild>
                  <button
                    className="flex items-center justify-center h-12 w-12 rounded-xl hover:bg-accent text-foreground transition-colors cursor-pointer outline-none"
                    onClick={() => setIsDesktopMenuOpen(!isDesktopMenuOpen)}
                  >
                    <Menu className="h-8 w-8" strokeWidth={2.5} />
                    <span className="sr-only">Open menu</span>
                  </button>
                </HoverCardTrigger>

                <HoverCardContent
                  side="bottom"
                  align="start"
                  className="inline-block p-0 max-w-[80vw] w-max min-w-[150px] border-border shadow-xl rounded-xl overflow-visible z-[50]"
                  sideOffset={0}
                >
                  <div className="p-5 pb-2 border-b border-border bg-background rounded-t-xl flex justify-center">
                    <img src="/logo-new.svg" className="h-auto max-h-10 w-[110px] sm:w-[150px] object-contain" alt="Site Logo" />
                  </div>

                  <div className="flex flex-col p-2 bg-background rounded-b-xl">
                    {toolCategories.map((category) => {
                      const IconToUse = category.name === "PDF Tools" ? PdfIcon : category.icon;
                      return (
                        <HoverCard key={category.id} openDelay={0} closeDelay={100}>
                          <HoverCardTrigger asChild>
                            <button
                              type="button"
                              className="w-full text-left inline-flex items-center justify-start px-2 py-2 text-sm font-bold text-foreground hover:bg-accent rounded-lg cursor-pointer transition-all group relative"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {IconToUse && (
                                  <IconToUse className="h-6 w-6 text-muted-foreground group-hover:text-blue-600" />
                                )}
                                <span className="ml-2 text-sm text-foreground">{category.nameKey ? (t[category.nameKey] || category.name) : category.name}</span>
                              </div>
                            </button>
                          </HoverCardTrigger>

                          <HoverCardContent
                            side="right"
                            align="start"
                            className="inline-block w-max min-w-[150px] p-1 ml-1 max-w-[95vw] shadow-2xl border-border bg-popover rounded-xl z-[60]"
                            sideOffset={12}
                          >
                            <div className="grid gap-1">
                              <div className="px-2 py-2 text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 border-b border-border/50 select-none">
                                {IconToUse && (
                                  <IconToUse className="h-5 w-5 inline-block mr-2 text-muted-foreground" />
                                )}
                                <span className="sr-only">{category.nameKey ? (t[category.nameKey] || category.name) : category.name}</span>
                              </div>
                              {category.tools.map((tool) => (
                                <Link
                                  key={tool.name}
                                  href={tool.href}
                                  onClick={() => setIsDesktopMenuOpen(false)}
                                  className="group flex items-center justify-between gap-3 px-1 py-0.5 text-sm font-medium text-foreground hover:bg-accent rounded-lg transition-colors w-full"
                                >
                                  <div className="flex items-center gap-3">
                                    {tool.icon ? (
                                      <tool.icon className="h-6 w-6 text-primary flex-shrink-0" />
                                    ) : (
                                      <Code className="h-6 w-6 text-primary flex-shrink-0" />
                                    )}
                                    <span className="ml-2 text-sm text-foreground whitespace-nowrap">{(tool as any).nameKey ? (t[(tool as any).nameKey] || tool.name) : tool.name}</span>
                                  </div>
                                  <div className="ml-3 flex items-center gap-1 flex-shrink-0">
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

                  <div className="border-t border-border p-2 bg-muted/20 rounded-b-xl">
                    <Link
                      href="/"
                      onClick={() => {
                        setIsDesktopMenuOpen(false);
                        try { localStorage.removeItem('home-search'); } catch { /* ignore */ }
                        if (typeof window !== 'undefined') window.location.href = '/';
                      }}
                      className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-background rounded-lg transition-colors"
                    >
                      <Home className="h-5 w-5 text-blue-600" />
                      {t['home'] || 'Home'}
                    </Link>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>

            {/* Mobile: button + conditional menu - ẨN TRÊN MOBILE */}
            <div className="hidden">
              <button
                className="flex items-center justify-center h-12 w-12 rounded-xl hover:bg-accent text-foreground transition-colors cursor-pointer outline-none"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsMobileMenuOpen((s) => !s);
                }}
              >
                <Menu className="h-8 w-8" strokeWidth={2.5} />
                <span className="sr-only">Open menu</span>
              </button>
            </div>

            {false && isMobileMenuOpen && (
              <div
                className={`${mobileMenuHiddenOnDesktop} fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <div
                  className="absolute left-0 top-0 bottom-0 w-[86vw] max-w-[420px] bg-background border border-border sm:rounded-r-lg shadow-lg overflow-hidden m-0 flex flex-col"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between p-4 border-b border-border">
                    <div className="flex items-center gap-3">
                      <img src="/logo-new.svg" className="h-8 w-auto object-contain" alt="Site Logo" />
                    </div>
                    <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 rounded-md hover:bg-accent">
                      <X className="h-5 w-5" />
                      <span className="sr-only">Close menu</span>
                    </button>
                  </div>

                  <div className="overflow-auto p-4 flex-1">
                    {toolCategories.map((category) => (
                      <div key={category.id} className="mb-4">
                        <MobileCategory category={category} IconToUse={category.name === 'PDF Tools' ? PdfIcon : category.icon} t={t} setIsMobileMenuOpen={setIsMobileMenuOpen} />
                      </div>
                    ))}

                    <div className="border-t border-border mt-2 pt-2">
                      <Link
                        href="/"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          try { localStorage.removeItem('home-search'); } catch { /* ignore */ }
                          if (typeof window !== 'undefined') window.location.href = '/';
                        }}
                        className="flex items-center gap-3 px-3 py-2 text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-background rounded-lg transition-colors"
                      >
                        <Home className="h-5 w-5 text-blue-600" />
                        {t['home'] || 'Home'}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        {/* MOBILE/IPAD LAYOUT: Logo (left) | AllToolsButton (center) | Buttons (right) */}
        <div className="flex-1 flex items-center justify-between xl:hidden">
          {/* Logo - Bên trái trên mobile */}
          <div className="flex-shrink-0">
            <Link
              href="/"
              className="flex items-center transition-opacity hover:opacity-80"
              onClick={() => {
                try { localStorage.removeItem('home-search'); } catch { /* ignore */ }
                if (typeof window !== 'undefined') window.location.href = '/';
              }}
            >
              <img 
                src="/logo-new.svg" 
                className="h-auto max-h-12 w-[100px] object-contain" 
                alt="Site Logo" 
              />
            </Link>
          </div>

          {/* Nút All Tools - Ở giữa trên mobile */}
          <div className="flex-1 flex items-center justify-center">
            <AllToolsButton t={t} />
          </div>

          {/* PHẢI - Buttons trên mobile */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <ModeToggle />
            <UserMenuDropdown />
          </div>
        </div>

        {/* DESKTOP LAYOUT: Menu (left) | Logo (center) | Buttons (right) */}
        <div className="hidden xl:flex flex-1 items-center justify-between">
          {/* Logo - Giữa trên desktop */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none sm:w-full sm:flex sm:justify-center">
            <Link
              href="/"
              className="flex items-center transition-opacity hover:opacity-80 pointer-events-auto"
              onClick={() => {
                try { localStorage.removeItem('home-search'); } catch { /* ignore */ }
                if (typeof window !== 'undefined') window.location.href = '/';
              }}
            >
              <img 
                src="/logo-new.svg" 
                className="h-auto max-h-16 md:max-h-20 lg:max-h-[72px] w-[140px] md:w-[180px] lg:w-[260px] object-contain" 
                alt="Site Logo" 
              />
            </Link>
          </div>

          {/* PHẢI - Buttons trên desktop */}
          <div className="flex items-center gap-1.5 md:gap-3 ml-auto flex-shrink-0 relative z-20">
            {/* NÚT DARK/LIGHT MODE - ĐÃ THÊM */}
            <ModeToggle />
            
            {/* Login/Signup buttons (when not logged in) or User avatar (when logged in) */}
            <UserMenuDropdown />
            
            {/* Settings Icon - ẨN HOÀN TOÀN */}
          </div>
        </div>

      </div>
    </header>
  );
}

function UserMenuDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  const checkAuth = async () => {
    setLoading(true);
    try {
      // Note: HttpOnly cookies cannot be read by JavaScript (document.cookie)
      // But they are automatically sent with fetch requests when credentials: 'include'
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
      
      const res = await fetch('/api/auth/me', {
        credentials: 'include', // Important: include cookies (HttpOnly cookies are sent automatically)
        cache: 'no-store', // Don't cache auth state
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      // Check if response is ok before parsing JSON
      if (!res.ok) {
        // If response is not ok, user is likely not authenticated
        setUser(null);
        setLoading(false);
        return;
      }
      
      const data = await res.json();
      
      // Check if response has error field (error response format)
      if (data.error) {
        setUser(null);
        return;
      }
      
      console.log('[Header] Auth check result:', { 
        status: res.status,
        success: data.success, 
        hasUser: !!data.data?.user,
        userEmail: data.data?.user?.email
      });
      
      // API returns 200 with success:true when logged in, success:false when not
      if (data.success && data.data?.user) {
        setUser(data.data.user);
        console.log('[Header] ✅ User set:', data.data.user?.email || 'no email');
      } else {
        setUser(null);
        console.log('[Header] ❌ No user found');
      }
    } catch (error: any) {
      // Only log actual errors, not expected network failures
      if (error.name === 'AbortError' || error.name === 'TypeError' || error.message === 'Failed to fetch') {
        // Network error, timeout, or fetch failure - silently fail (user might be offline or server not ready)
        // This is expected behavior when user is not logged in or server is not available
        setUser(null);
      } else {
        console.error('[Header] ❌ Auth check error:', error);
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial check
    checkAuth();
    
    // Re-check on focus (in case user logged in another tab)
    const handleFocus = () => {
      console.log('[Header] Window focus - rechecking auth');
      checkAuth();
    };
    
    // Re-check when auth state changes (after login/logout)
    const handleAuthChange = () => {
      console.log('[Header] Auth state changed event received');
      // Add delay to ensure cookie is set
      setTimeout(() => {
        checkAuth();
      }, 500);
    };
    
    // Also check on page load/visibility change (for redirect after login)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log('[Header] Page visible - rechecking auth');
        checkAuth();
      }
    };
    
    window.addEventListener('focus', handleFocus);
    window.addEventListener('auth-state-changed', handleAuthChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Re-check after a short delay (for redirect after login)
    const timeoutId = setTimeout(() => {
      console.log('[Header] Initial delay check');
      checkAuth();
    }, 1000);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('auth-state-changed', handleAuthChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearTimeout(timeoutId);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      // Redirect to home page after logout
      window.location.href = '/';
    } catch (error) {
      console.error('Logout error:', error);
      // Still redirect even if API call fails
      window.location.href = '/';
    }
  };

  // Show loading placeholder while checking auth
  if (loading) {
    return (
      <div className="h-11 w-11 rounded-full bg-muted animate-pulse"></div>
    );
  }

  // Show login/signup buttons if not logged in
  if (!user) {
    return (
      <div className="flex items-center gap-1 sm:gap-1.5 sm:gap-2 md:gap-3 flex-shrink-0">
        <Link href="/login">
          <Button variant="ghost" className="h-8 sm:h-9 md:h-11 px-2 sm:px-3 md:px-5 text-xs sm:text-sm md:text-base font-bold text-foreground hover:text-blue-600 hover:bg-accent rounded-lg whitespace-nowrap">
            {t['login'] || 'Login'}
          </Button>
        </Link>
        <Link href="/signup">
          <Button className="h-8 sm:h-9 md:h-11 px-2.5 sm:px-4 md:px-6 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm md:text-base font-bold rounded-lg shadow-md transition-all active:scale-95 whitespace-nowrap">
            {t['signup'] || 'Sign up'}
          </Button>
        </Link>
      </div>
    );
  }

  // Show user avatar dropdown when logged in
  return (
    <div className="relative">
      <HoverCard open={isOpen} onOpenChange={setIsOpen} openDelay={0} closeDelay={200}>
        <HoverCardTrigger asChild>
          <button
            className="flex items-center justify-center h-11 w-11 rounded-full hover:bg-accent text-foreground transition-colors cursor-pointer outline-none overflow-hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            {user.oauthAccounts?.[0]?.picture ? (
              <img 
                src={user.oauthAccounts[0].picture} 
                alt={user.email}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                {user.email.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="sr-only">User menu</span>
          </button>
        </HoverCardTrigger>

        <HoverCardContent
          side="bottom"
          align="end"
          className="w-64 p-0 border-border shadow-xl rounded-xl overflow-hidden z-[50]"
          sideOffset={8}
        >
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                <User className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {user.email.split('@')[0] || 'User'}
                </p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="p-2">
            <Link
              href="/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-foreground hover:bg-accent rounded-lg transition-colors"
            >
              <Settings className="h-5 w-5 text-muted-foreground" />
              <span>{t['auth.accountSettings'] || 'Account Settings'}</span>
            </Link>

            <Link
              href="/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-foreground hover:bg-accent rounded-lg transition-colors"
            >
              <Crown className="h-5 w-5 text-yellow-500" />
              <span>{t['auth.upgradePremium'] || 'Upgrade to Premium Account'}</span>
            </Link>
          </div>

          <div className="border-t border-border p-2">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 hover:font-bold rounded-lg transition-all"
            >
              <LogOut className="h-5 w-5" />
              <span>{t['auth.logout'] || 'Logout'}</span>
            </button>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}