"use client";

import Link from "next/link";
import { useState } from "react";
import { Facebook, Twitter, Instagram, Youtube, Github, Globe } from "lucide-react";
export function Footer() {
  const currentYear = new Date().getFullYear();
  const [language, setLanguage] = useState('en');
  const translations = {
    en: {
      product: "PRODUCT",
      home: "Home",
      features: "Features",
      pricing: "Pricing",
      tools: "Tools",
      faq: "FAQ",
      resources: "RESOURCES",
      desktopApp: "Desktop App",
      mobileApp: "Mobile App",
      api: "API",
      extensions: "Extensions",
      tutorials: "Tutorials",
      solutions: "SOLUTIONS",
      business: "Business",
      education: "Education",
      developers: "Developers",
      nonProfit: "Non-Profit",
      legal: "LEGAL",
      security: "Security",
      privacy: "Privacy",
      terms: "Terms",
      cookies: "Cookies",
      company: "COMPANY",
      aboutUs: "About Us",
      contact: "Contact",
      blog: "Blog",
      press: "Press",
      careers: "Careers",
      getItOn: "GET IT ON",
      downloadOn: "Download on the",
      downloadFor: "Download for",
      googlePlay: "Google Play",
      appStore: "App Store",
      microsoftStore: "Microsoft Store",
      windowsDesktop: "Windows Desktop",
      mobile: "Mobile",
      language: "Language",
      copyright: `© MultiTool ${currentYear} • All-in-One Toolkit`,
      madeWithLove: "Made with ❤️ for creators worldwide",
      viewAll: "View All →",
      downloadSection: "Downloads"
    },
    vi: {
      product: "SẢN PHẨM",
      home: "Trang chủ",
      features: "Tính năng",
      pricing: "Giá cả",
      tools: "Công cụ",
      faq: "FAQ",
      resources: "TÀI NGUYÊN",
      desktopApp: "Ứng dụng Desktop",
      mobileApp: "Ứng dụng di động",
      api: "API",
      extensions: "Tiện ích mở rộng",
      tutorials: "Hướng dẫn",
      solutions: "GIẢI PHÁP",
      business: "Doanh nghiệp",
      education: "Giáo dục",
      developers: "Nhà phát triển",
      nonProfit: "Phi lợi nhuận",
      legal: "PHÁP LÝ",
      security: "Bảo mật",
      privacy: "Quyền riêng tư",
      terms: "Điều khoản",
      cookies: "Cookies",
      company: "CÔNG TY",
      aboutUs: "Về chúng tôi",
      contact: "Liên hệ",
      blog: "Blog",
      press: "Báo chí",
      careers: "Tuyển dụng",
      getItOn: "TẢI VỀ",
      downloadOn: "Tải trên",
      downloadFor: "Tải cho",
      googlePlay: "Google Play",
      appStore: "App Store",
      microsoftStore: "Microsoft Store",
      windowsDesktop: "Windows Desktop",
      mobile: "Điện thoại",
      language: "Ngôn ngữ",
      copyright: `© MultiTool ${currentYear} • Bộ công cụ đa năng`,
      madeWithLove: "Được tạo bằng ❤️ cho các nhà sáng tạo toàn cầu",
      viewAll: "Xem tất cả →",
      downloadSection: "Tải xuống"
    }
  };

  const t = translations[language as 'en' | 'vi'];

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
            <Link href="https://github.com" className="text-slate-400 hover:text-white transition-colors">
              <Github className="w-5 h-5" />
            </Link>
          </div>

          {/* Language Selector */}
          <div className="relative inline-block">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
              <Globe className="w-4 h-4" />
              <span>{t.language}</span>
            </div>
            <select 
              className="bg-slate-800 border border-slate-700 text-slate-300 px-4 py-2 rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 w-48 cursor-pointer"
              aria-label="Select language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="en">English</option>
              <option value="vi">Tiếng Việt</option>
            </select>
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