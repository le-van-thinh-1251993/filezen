"use client";

import Link from "next/link";
import { Facebook, Twitter, Instagram, Youtube, ChevronUp, Globe, Check, Code2, Activity, History, Github, Mail, ArrowRight } from "lucide-react";
import { useLanguage } from "./language-context";
import { languages } from "@/lib/languages";
import { FilezenLogo } from "./filezen-logo";
import { useEffect, useRef, useState } from "react";

export function Footer() {
  const { language, setLanguage, t } = useLanguage();
  const footerRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

  // Intersection Observer for fade-in animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    const currentRef = footerRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, []);

  // Generate particles only on client-side to avoid hydration mismatch
  useEffect(() => {
    // Reduced density: from 20 to 12 particles
    const generatedParticles = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
    }));
    setParticles(generatedParticles);
  }, []);

  return (
    <footer 
      ref={footerRef}
      className="relative mt-20 overflow-hidden w-full"
      style={{
        animation: isVisible ? 'footerFadeIn 1s ease-out forwards' : 'none',
        opacity: isVisible ? 1 : 0,
      }}
    >
      {/* Main Footer Container - Full width across all devices */}
      <div className="relative w-full py-12 md:py-16">
        <div 
          className="relative p-6 md:p-10 lg:p-12"
          style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
            boxShadow: '0 15px 40px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(59, 130, 246, 0.08)',
          }}
        >
          {/* Floating Particles - Client-side only to avoid hydration mismatch */}
          {particles.length > 0 && (
            <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none" suppressHydrationWarning>
              {particles.map((particle) => (
                <div
                  key={particle.id}
                  className="absolute rounded-full"
                  style={{
                    left: `${particle.x}%`,
                    top: `${particle.y}%`,
                    width: '2px',
                    height: '2px',
                    background: 'rgba(59, 130, 246, 0.3)',
                    boxShadow: '0 0 3px rgba(59, 130, 246, 0.4)',
                    animation: `particleFloat 8s ease-in-out infinite`,
                    animationDelay: `${particle.delay}s`,
                  } as React.CSSProperties}
                />
              ))}
            </div>
          )}

          {/* Animated Wave Line - Slower and dimmer */}
          <div className="absolute left-0 right-0 top-1/3 h-px overflow-hidden pointer-events-none">
            <div
              className="h-full w-full"
              style={{
                background: 'linear-gradient(90deg, transparent 0%, rgba(59, 130, 246, 0.6) 20%, rgba(20, 184, 166, 0.6) 80%, transparent 100%)',
                boxShadow: '0 0 12px rgba(59, 130, 246, 0.3), 0 0 24px rgba(20, 184, 166, 0.2)',
                animation: 'waveFlow 25s linear infinite',
              }}
            />
          </div>

          {/* Top Center: Logo and Tagline */}
          <div className="relative z-10 text-center mb-12 md:mb-16 px-4 sm:px-6 md:px-8 lg:px-12">
            <div className="relative flex justify-center mb-4">
              {/* Subtle radial gradient glow behind logo - only in light mode */}
              <div 
                className="absolute inset-0 -z-10 dark:hidden"
                style={{
                  background: 'radial-gradient(circle at center, rgba(15,23,42,0.04), transparent 70%)',
                  width: '200%',
                  height: '200%',
                  left: '-50%',
                  top: '-50%',
                }}
              />
              {/* Force white text for logo in footer since footer always has dark background */}
              <FilezenLogo className="h-12 md:h-14 relative z-0" animated={true} forceLight={true} />
            </div>
            <p className="text-slate-400 text-sm md:text-base font-light tracking-wide">
              {t['footerTagline1'] || 'Less noise. More flow.'}
            </p>
            <p className="text-slate-500 text-xs md:text-sm font-light mt-1">
              {t['footerTagline2'] || 'Your files, handled calmly.'}
            </p>
          </div>

          {/* Footer Sections - 5 Columns */}
          <div className="relative z-10 grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-10 mb-10">
            {/* 1. CORE TOOLS */}
            <div>
              <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
                {t['footerCoreTools'] || 'CORE TOOLS'}
              </h3>
              <ul className="space-y-3">
                {[
                  { label: t['footerCompressPdf'] || 'Compress PDF', href: '/tools/pdf/compress-pdf' },
                  { label: t['footerMergePdf'] || 'Merge PDF', href: '/tools/pdf/merge-pdf' },
                  { label: t['footerSplitPdf'] || 'Split PDF', href: '/tools/pdf/split-pdf' },
                  { label: t['footerPdfToWord'] || 'PDF → Word', href: '/tools/pdf/to-word' },
                  { label: t['footerImageTools'] || 'Image Tools', href: '/tools?category=image-tools' },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-slate-400 hover:text-white text-sm transition-all duration-300 inline-block hover:-translate-y-0.5 hover:opacity-100 opacity-80"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* 2. FOR HUMANS */}
            <div>
              <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
                {t['footerForHumans'] || 'FOR HUMANS'}
              </h3>
              <ul className="space-y-3">
                {[
                  { label: t['footerHowItWorks'] || 'How it works', href: '/how-it-works' },
                  { label: t['footerPrivacyFirst'] || 'Privacy-first design', href: '/privacy' },
                  { label: t['footerSecurityOverview'] || 'Security overview', href: '/security' },
                  { label: t['footerAllTools'] || 'Explore tools', href: '/tools', icon: ArrowRight },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-slate-400 hover:text-white text-sm transition-all duration-300 inline-flex items-center gap-1 hover:-translate-y-0.5 hover:opacity-100 opacity-80 group"
                    >
                      {item.label}
                      {item.icon && (
                        <item.icon className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5" />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3. FOR DEVS */}
            <div>
              <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
                {t['footerForDevs'] || 'FOR DEVS'}
              </h3>
              <ul className="space-y-3">
                {[
                  { label: t['footerApiDocs'] || 'API Docs', href: '/api', icon: Code2 },
                  { label: t['footerStatus'] || 'Status', href: '/status', icon: Activity },
                  { label: t['footerChangelog'] || 'Changelog', href: '/changelog', icon: History },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-slate-400 hover:text-white text-sm transition-all duration-300 inline-flex items-center gap-2 hover:-translate-y-0.5 hover:opacity-100 opacity-80 group"
                    >
                      {item.icon && (
                        <item.icon className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                      )}
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* 4. TRUST */}
            <div>
              <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
                {t['footerTrust'] || 'TRUST'}
              </h3>
              <ul className="space-y-3">
                {[
                  t['footerNoFileStored'] || 'No file stored',
                  t['footerEndToEnd'] || 'End-to-end processing',
                  t['footerGdprReady'] || 'GDPR ready',
                ].map((item, idx) => (
                  <li key={idx} className="text-slate-400 text-sm flex items-start gap-2">
                    <span className="text-slate-500 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 5. CONTACT */}
            <div>
              <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
                {t['footerContact'] || 'CONTACT'}
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="mailto:hello@filezen.io"
                    className="text-slate-400 hover:text-white text-sm transition-all duration-300 inline-flex items-center gap-2 hover:-translate-y-0.5 hover:opacity-100 opacity-80 group"
                  >
                    <Mail className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                    hello@filezen.io
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://twitter.com/filezen"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-white text-sm transition-all duration-300 inline-flex items-center gap-2 hover:-translate-y-0.5 hover:opacity-100 opacity-80 group"
                  >
                    <Twitter className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                    <span className="font-mono">𝕏</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://github.com/filezen"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-white text-sm transition-all duration-300 inline-flex items-center gap-2 hover:-translate-y-0.5 hover:opacity-100 opacity-80 group"
                  >
                    <Github className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                    GitHub
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Single Divider and Combined Bottom Section */}
          <div className="relative z-10 pt-6 px-4 sm:px-6 md:px-8 lg:px-12">
            {/* Single soft divider */}
            <div 
              className="h-px mb-6"
              style={{
                background: 'linear-gradient(90deg, transparent 0%, rgba(59, 130, 246, 0.25) 50%, transparent 100%)',
                boxShadow: '0 0 8px rgba(59, 130, 246, 0.15)',
              }}
            />
            
            {/* Copyright + Signature - Same row */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-6 text-sm">
              <div className="flex flex-col gap-1">
                <p className="text-slate-500">{t['footerCopyrightText'] || '© 2025 FileZen. Built for focus.'}</p>
                <p className="text-slate-400 text-xs">{t['madeWithLove'] || 'Made with ❤️ for creators worldwide'}</p>
              </div>
              <p className="text-slate-400 italic opacity-70" style={{ letterSpacing: '0.01em' }}>
                {t['footerSignatureText'] || 'Take a breath. Your files are done.'}
              </p>
            </div>

            {/* Social + Language - Same row */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Social Icons - Smaller */}
              <div className="flex items-center space-x-3">
                <Link 
                  href="https://facebook.com" 
                  className="text-slate-400 hover:text-blue-400 transition-all duration-300 hover:opacity-80"
                >
                  <Facebook className="w-4 h-4" />
                </Link>
                <Link 
                  href="https://twitter.com" 
                  className="text-slate-400 hover:text-blue-300 transition-all duration-300 hover:opacity-80"
                >
                  <Twitter className="w-4 h-4" />
                </Link>
                <Link 
                  href="https://instagram.com" 
                  className="text-slate-400 hover:text-pink-400 transition-all duration-300 hover:opacity-80"
                >
                  <Instagram className="w-4 h-4" />
                </Link>
                <Link 
                  href="https://youtube.com" 
                  className="text-slate-400 hover:text-red-400 transition-all duration-300 hover:opacity-80"
                >
                  <Youtube className="w-4 h-4" />
                </Link>
              </div>

              {/* Language Selector - Smaller */}
              <div className="relative group w-48">           
                {/* Dropdown menu */}
                <div className="absolute bottom-full right-0 w-96 max-w-[calc(100vw-2rem)] pb-2 hidden group-hover:block z-50">
                  <div className="bg-white text-slate-800 rounded-lg shadow-xl overflow-hidden p-4 w-full">
                    <div className="grid grid-cols-3 gap-2">
                      {languages.map((lng) => {
                        const isEnabled = ['en', 'vi'].includes(lng.code);
                        return (
                          <button
                            key={lng.code}
                            disabled={!isEnabled}
                            onClick={() => {
                              if (!isEnabled) return;
                              // #region agent log
                              fetch('http://127.0.0.1:7242/ingest/527d2029-5707-4484-80a5-4097acac0526',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId:'debug-session',runId:'run1',hypothesisId:'H2',location:'footer.tsx:languageSelect',message:'Language option clicked',data:{code:lng.code},timestamp:Date.now()})}).catch(()=>{});
                              // #endregion
                              // set context
                              setLanguage(lng.code as any);
                              try {
                                // persist to cookie for server-read on next request (1 year)
                                document.cookie = `language=${lng.code}; path=/; max-age=${60 * 60 * 24 * 365}`;
                              } catch {
                                // ignore
                              }
                              try {
                                localStorage.setItem('language', lng.code);
                              } catch {
                                // ignore
                              }
                            }}
                            className={`flex items-center justify-between w-full text-left px-3 py-2 text-sm rounded ${
                              !isEnabled
                                ? 'text-slate-400 cursor-not-allowed opacity-50'
                                : language === lng.code
                                ? 'bg-slate-900/5 text-slate-900 font-semibold'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <span>{lng.native}</span>
                            {language === lng.code && <Check className="w-4 h-4 text-slate-900" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                {/* Button chính - Smaller */}
                <button
                  className="flex items-center justify-between w-full px-2.5 py-1.5 bg-slate-800/60 border border-slate-700/50 rounded-md text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all duration-200 text-sm"
                  onClick={() => {
                    // #region agent log
                    fetch('http://127.0.0.1:7242/ingest/527d2029-5707-4484-80a5-4097acac0526',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId:'debug-session',runId:'run1',hypothesisId:'H1',location:'footer.tsx:languageToggle',message:'Language toggle clicked',data:{currentLanguage:language},timestamp:Date.now()})}).catch(()=>{});
                    // #endregion
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" />
                    <span className="text-xs">{languages.find(l => l.code === language)?.native ?? 'English'}</span>
                  </div>
                  <ChevronUp className="w-3 h-3 transition-transform duration-200 group-hover:rotate-180" />
                </button>           
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
