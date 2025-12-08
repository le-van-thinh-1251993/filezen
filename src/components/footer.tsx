"use client";

import Link from "next/link";
import { Facebook, Twitter, Instagram, Youtube, ChevronUp } from "lucide-react";
import { useLanguage } from "./language-context";

export function Footer() {
  const { language, setLanguage, t } = useLanguage();

  // Cấu hình các BADGE download - CHỈ HIỂN THỊ BADGE
  const downloadBadges = [
    {
      id: 1,
      badgeUrl: "https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg",
      alt: "Get it on Google Play",
      downloadUrl: "https://play.google.com/store/apps/details?id=com.multitool.app",
      external: true,
      height: '48px',
      with: '92px'
    },
    {
      id: 2,
      badgeUrl: "https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg",
      alt: "Download on the App Store",
      downloadUrl: "https://apps.apple.com/app/multitool/id1234567890",
      external: true,
      height: '48px',
      with: '92px'
    },
    {
      id: 3,
      badgeUrl: "https://upload.wikimedia.org/wikipedia/commons/f/f7/Get_it_from_Microsoft_Badge.svg",
      alt: "Get it from Microsoft Store",
      downloadUrl: "https://www.microsoft.com/en-us/p/multitool/9nblggh4nns1",
      external: true,
      height: '35px',
      with: '90px'
    },
  ];

  return (
    <footer className="bg-slate-900 text-slate-200 mt-20">
      <div className="container mx-auto px-4 py-12">
        
        {/* HÀNG 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-8 pb-10 border-b border-slate-700">
          
          {/* Product */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-white mb-4">{t.product}</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-slate-400 hover:text-white transition-colors text-sm">{t.home}</Link></li>
              <li><Link href="/features" className="text-slate-400 hover:text-white transition-colors text-sm">{t.features}</Link></li>
              <li><Link href="/pricing" className="text-slate-400 hover:text-white transition-colors text-sm">{t.pricing}</Link></li>
              <li><Link href="/tools" className="text-slate-400 hover:text-white transition-colors text-sm">{t.tools}</Link></li>
              <li><Link href="/faq" className="text-slate-400 hover:text-white transition-colors text-sm">{t.faq}</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-white mb-4">{t.resources}</h3>
            <ul className="space-y-2">
              <li><Link href="/desktop" className="text-slate-400 hover:text-white transition-colors text-sm">{t.desktopApp}</Link></li>
              <li><Link href="/mobile" className="text-slate-400 hover:text-white transition-colors text-sm">{t.mobileApp}</Link></li>
              <li><Link href="/api" className="text-slate-400 hover:text-white transition-colors text-sm">{t.api}</Link></li>
              <li><Link href="/extensions" className="text-slate-400 hover:text-white transition-colors text-sm">{t.extensions}</Link></li>
              <li><Link href="/tutorials" className="text-slate-400 hover:text-white transition-colors text-sm">{t.tutorials}</Link></li>
            </ul>
          </div>

          {/* Solutions */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-white mb-4">{t.solutions}</h3>
            <ul className="space-y-2">
              <li><Link href="/business" className="text-slate-400 hover:text-white transition-colors text-sm">{t.business}</Link></li>
              <li><Link href="/education" className="text-slate-400 hover:text-white transition-colors text-sm">{t.education}</Link></li>
              <li><Link href="/developers" className="text-slate-400 hover:text-white transition-colors text-sm">{t.developers}</Link></li>
              <li><Link href="/nonprofit" className="text-slate-400 hover:text-white transition-colors text-sm">{t.nonProfit}</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-white mb-4">{t.legal}</h3>
            <ul className="space-y-2">
              <li><Link href="/security" className="text-slate-400 hover:text-white transition-colors text-sm">{t.security}</Link></li>
              <li><Link href="/privacy" className="text-slate-400 hover:text-white transition-colors text-sm">{t.privacy}</Link></li>
              <li><Link href="/terms" className="text-slate-400 hover:text-white transition-colors text-sm">{t.terms}</Link></li>
              <li><Link href="/cookies" className="text-slate-400 hover:text-white transition-colors text-sm">{t.cookies}</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-white mb-4">{t.company}</h3>
            <ul className="space-y-2">
              <li><Link href="/about" className="text-slate-400 hover:text-white transition-colors text-sm">{t.aboutUs}</Link></li>
              <li><Link href="/contact" className="text-slate-400 hover:text-white transition-colors text-sm">{t.contact}</Link></li>
              <li><Link href="/blog" className="text-slate-400 hover:text-white transition-colors text-sm">{t.blog}</Link></li>
              <li><Link href="/press" className="text-slate-400 hover:text-white transition-colors text-sm">{t.press}</Link></li>
              <li><Link href="/careers" className="text-slate-400 hover:text-white transition-colors text-sm">{t.careers}</Link></li>
            </ul>
          </div>

          {/* App Downloads - HIỂN THỊ BADGE TO, VỪA KHÍT */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-white mb-4">Downloads</h3>
            <div className="space-y-3">
              {downloadBadges.map((badge) => (
                <img 
                  key={badge.id}
                  src={badge.badgeUrl}
                  alt={badge.alt}
                  className="w-full cursor-pointer hover:opacity-90 transition-opacity duration-200"
                  style={{ height: badge.height,width: badge.with, objectFit: 'contain' }}
                  onClick={() => window.open(badge.downloadUrl, '_blank', 'noopener,noreferrer')}
                  loading="lazy"
                />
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
          <div className="relative group">           
            {/* Dropdown menu */}
            <div className="absolute bottom-full left-0 w-full pb-2 hidden group-hover:block">
              <div className="bg-slate-800 border border-slate-700 rounded-lg shadow-xl overflow-hidden">               
                {/* English Option */}
                <button 
                  onClick={() => setLanguage('en')} 
                  className={`w-full text-left px-4 py-2 text-sm transition-colors hover:bg-slate-700 ${
                    language === 'en' ? 'text-white font-semibold bg-slate-700/50' : 'text-slate-400'
                  }`}
                >
                  English
                </button>
                {/* Vietnamese Option */}
                <button 
                  onClick={() => setLanguage('vi')} 
                  className={`w-full text-left px-4 py-2 text-sm transition-colors hover:bg-slate-700 ${
                    language === 'vi' ? 'text-white font-semibold bg-slate-700/50' : 'text-slate-400'
                  }`}
                >
                  Tiếng Việt
                </button>               
              </div>
            </div>
            {/* Button chính */}
            <button className="flex items-center justify-between w-40 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors">
              <span>{language === 'en' ? 'English' : 'Tiếng Việt'}</span>
              <ChevronUp className="w-4 h-4 transition-transform duration-200 group-hover:rotate-180" />
            </button>           
          </div>
          {/* Copyright */}
          <div className="text-center sm:text-right">
            <p className="text-slate-500 text-sm">
              {t.copyright}
            </p>
            <p className="text-slate-600 text-xs mt-1">
              {t.madeWithLove}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}