"use client";

import Link from "next/link";
import { Facebook, Twitter, Instagram, Youtube, ChevronUp, Globe, Check } from "lucide-react";
import { useLanguage } from "./language-context";
import { languages } from "@/lib/languages";

export function Footer() {
  const { language, setLanguage, t } = useLanguage();

  // Cấu hình các BADGE download - CHỈ HIỂN THỊ BADGE
  const downloadBadges = [
    {
      id: 1,
      badgeUrl: "/badges/google-play.svg",
      alt: "Get it on Google Play",
      downloadUrl: "https://play.google.com/store/apps/details?id=com.multitool.app",
      external: true,
    },
    {
      id: 2,
      badgeUrl: "/badges/app-store.svg",
      alt: "Download on the App Store",
      downloadUrl: "https://apps.apple.com/app/multitool/id1234567890",
      external: true,
    },
    {
      id: 3,
      badgeUrl: "/badges/microsoft.svg",
      alt: "Get it from Microsoft Store",
      downloadUrl: "https://www.microsoft.com/en-us/p/multitool/9nblggh4nns1",
      external: true,
    },
  ];

  return (
    <footer className="bg-slate-900 text-slate-200 mt-20">
      <div className="container mx-auto px-4 py-12">
        
        {/* HÀNG 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-8 pb-10 border-b border-slate-700">
          
          {/* Product */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-white mb-4">{t['product'] || 'PRODUCT'}</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-slate-400 hover:text-white transition-colors text-sm">{t['home'] || 'Home'}</Link></li>
              <li><Link href="/features" className="text-slate-400 hover:text-white transition-colors text-sm">{t['features'] || 'Features'}</Link></li>
              <li><Link href="/pricing" className="text-slate-400 hover:text-white transition-colors text-sm">{t['pricing'] || 'Pricing'}</Link></li>
              <li><Link href="/tools" className="text-slate-400 hover:text-white transition-colors text-sm">{t['tools'] || 'Tools'}</Link></li>
              <li><Link href="/faq" className="text-slate-400 hover:text-white transition-colors text-sm">{t['faq'] || 'FAQ'}</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-white mb-4">{t['resources'] || 'RESOURCES'}</h3>
            <ul className="space-y-2">
              <li><Link href="/desktop" className="text-slate-400 hover:text-white transition-colors text-sm">{t['desktopApp'] || 'Desktop App'}</Link></li>
              <li><Link href="/mobile" className="text-slate-400 hover:text-white transition-colors text-sm">{t['mobileApp'] || 'Mobile App'}</Link></li>
              <li><Link href="/api" className="text-slate-400 hover:text-white transition-colors text-sm">{t['api'] || 'API'}</Link></li>
              <li><Link href="/extensions" className="text-slate-400 hover:text-white transition-colors text-sm">{t['extensions'] || 'Extensions'}</Link></li>
              <li><Link href="/tutorials" className="text-slate-400 hover:text-white transition-colors text-sm">{t['tutorials'] || 'Tutorials'}</Link></li>
            </ul>
          </div>

          {/* Solutions */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-white mb-4">{t['solutions'] || 'SOLUTIONS'}</h3>
            <ul className="space-y-2">
              <li><Link href="/business" className="text-slate-400 hover:text-white transition-colors text-sm">{t['business'] || 'Business'}</Link></li>
              <li><Link href="/education" className="text-slate-400 hover:text-white transition-colors text-sm">{t['education'] || 'Education'}</Link></li>
              <li><Link href="/developers" className="text-slate-400 hover:text-white transition-colors text-sm">{t['developers'] || 'Developers'}</Link></li>
              <li><Link href="/nonprofit" className="text-slate-400 hover:text-white transition-colors text-sm">{t['nonProfit'] || 'Non-Profit'}</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-white mb-4">{t['legal'] || 'LEGAL'}</h3>
            <ul className="space-y-2">
              <li><Link href="/security" className="text-slate-400 hover:text-white transition-colors text-sm">{t['security'] || 'Security'}</Link></li>
              <li><Link href="/privacy" className="text-slate-400 hover:text-white transition-colors text-sm">{t['privacy'] || 'Privacy'}</Link></li>
              <li><Link href="/terms" className="text-slate-400 hover:text-white transition-colors text-sm">{t['terms'] || 'Terms'}</Link></li>
              <li><Link href="/cookies" className="text-slate-400 hover:text-white transition-colors text-sm">{t['cookies'] || 'Cookies'}</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-white mb-4">{t['company'] || 'COMPANY'}</h3>
            <ul className="space-y-2">
              <li><Link href="/about" className="text-slate-400 hover:text-white transition-colors text-sm">{t['aboutUs'] || 'About Us'}</Link></li>
              <li><Link href="/contact" className="text-slate-400 hover:text-white transition-colors text-sm">{t['contact'] || 'Contact'}</Link></li>
              <li><Link href="/blog" className="text-slate-400 hover:text-white transition-colors text-sm">{t['blog'] || 'Blog'}</Link></li>
              <li><Link href="/press" className="text-slate-400 hover:text-white transition-colors text-sm">{t['press'] || 'Press'}</Link></li>
              <li><Link href="/careers" className="text-slate-400 hover:text-white transition-colors text-sm">{t['careers'] || 'Careers'}</Link></li>
            </ul>
          </div>

          {/* App Downloads - HIỂN THỊ BADGE TO, VỪA KHÍT */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-white mb-4">Downloads</h3>
            <div className="flex flex-col items-start gap-3">
              {downloadBadges.map((badge) => (
                <div
                  key={badge.id}
                  role="link"
                  tabIndex={0}
                  onClick={() => {
                    // #region agent log
                    fetch('http://127.0.0.1:7242/ingest/527d2029-5707-4484-80a5-4097acac0526',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId:'debug-session',runId:'run1',hypothesisId:'H3',location:'footer.tsx:badgeClick',message:'Download badge click',data:{badgeId:badge.id,url:badge.downloadUrl},timestamp:Date.now()})}).catch(()=>{});
                    // #endregion
                    window.open(badge.downloadUrl, '_blank', 'noopener,noreferrer');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      // #region agent log
                      fetch('http://127.0.0.1:7242/ingest/527d2029-5707-4484-80a5-4097acac0526',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId:'debug-session',runId:'run1',hypothesisId:'H3',location:'footer.tsx:badgeKeydown',message:'Download badge keydown',data:{badgeId:badge.id,url:badge.downloadUrl,key:e.key},timestamp:Date.now()})}).catch(()=>{});
                      // #endregion
                      window.open(badge.downloadUrl, '_blank', 'noopener,noreferrer');
                    }
                  }}
                  style={{
                    width: '190px',
                    height: '56px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#0f172a', // match footer bg to hide outline
                    padding: 0,
                    borderRadius: '8px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: 'none',
                    boxShadow: 'none',
                  }}
                >
                  <img
                    src={badge.badgeUrl}
                    alt={badge.alt}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      objectPosition: 'center',
                      padding: 0,
                      border: 'none',
                      outline: 'none',
                      display: 'block',
                      background: '#0f172a', // same as container
                      boxShadow: 'none',
                    }}
                    loading="lazy"
                    draggable={false}
                  />
                </div>
              ))}
            </div>
          </div>
          </div>

        {/* HÀNG 2 */}
        <div className="pt-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          
          {/* Social Icons */}
          <div className="flex items-center space-x-4">
            <Link href="https://facebook.com" className="text-slate-400 hover:text-blue-400 transition-colors">
              <Facebook className="w-5 h-5" />
            </Link>
            <Link href="https://twitter.com" className="text-slate-400 hover:text-blue-300 transition-colors">
              <Twitter className="w-5 h-5" />
            </Link>
            <Link href="https://instagram.com" className="text-slate-400 hover:text-pink-400 transition-colors">
              <Instagram className="w-5 h-5" />
            </Link>
            <Link href="https://youtube.com" className="text-slate-400 hover:text-red-400 transition-colors">
              <Youtube className="w-5 h-5" />
            </Link>
          </div>

          {/* Language Selector Wrapper */}
          <div className="relative group w-56">           
            {/* Dropdown menu */}
            <div className="absolute bottom-full left-0 w-full pb-2 hidden group-hover:block z-50">
              <div className="bg-white text-slate-800 rounded-lg shadow-xl overflow-hidden p-4 w-96">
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
            {/* Button chính */}
            <button
              className="flex items-center justify-between w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 hover:text-white transition-colors"
              onClick={() => {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/527d2029-5707-4484-80a5-4097acac0526',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId:'debug-session',runId:'run1',hypothesisId:'H1',location:'footer.tsx:languageToggle',message:'Language toggle clicked',data:{currentLanguage:language},timestamp:Date.now()})}).catch(()=>{});
                // #endregion
              }}
            >
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                <span>{languages.find(l => l.code === language)?.native ?? 'English'}</span>
              </div>
              <ChevronUp className="w-4 h-4 transition-transform duration-200 group-hover:rotate-180" />
            </button>           
          </div>
          {/* Copyright */}
          <div className="text-center sm:text-right">
            <p className="text-slate-500 text-sm">
              {t['copyright'] || '© Awesome! 2025 • All-in-One Toolkit'}
            </p>
            <p className="text-slate-600 text-xs mt-1">
              {t['madeWithLove'] || 'Made with ❤️ for creators worldwide'}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}