// src/components/footer.tsx
"use client";

import Link from "next/link";
import { useState } from "react"; // ⬅️ THÊM useState
import { Facebook, Twitter, Instagram, Youtube, Github, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Footer() {
  const currentYear = new Date().getFullYear();
  const [language, setLanguage] = useState('en'); // ⬅️ THÊM state cho ngôn ngữ

  // ⬇️ XÓA useTranslations, dùng object thay thế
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
      googlePlay: "Google Play",
      appStore: "App Store",
      macAppStore: "Mac App Store",
      microsoftStore: "Microsoft Store",
      language: "Language",
      copyright: `© MultiTool ${currentYear} • All-in-One Toolkit`,
      madeWithLove: "Made with ❤️ for creators worldwide"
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
      googlePlay: "Google Play",
      appStore: "App Store",
      macAppStore: "Mac App Store",
      microsoftStore: "Microsoft Store",
      language: "Ngôn ngữ",
      copyright: `© MultiTool ${currentYear} • Bộ công cụ đa năng`,
      madeWithLove: "Được tạo bằng ❤️ cho các nhà sáng tạo toàn cầu"
    }
  };

  const t = translations[language as 'en' | 'vi'];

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

          {/* App Downloads */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-white mb-4">{t.getItOn}</h3>
            <div className="space-y-3">
              {/* ... giữ nguyên các nút download ... */}
              <Button 
                variant="outline" 
                className="bg-slate-800 border-slate-700 hover:bg-slate-700 hover:text-white h-12 w-full justify-start px-4"
              >
                <div className="flex items-center w-full">
                  <div className="text-xl mr-3">📱</div>
                  <div className="text-left">
                    <div className="text-xs text-slate-400">GET IT ON</div>
                    <div className="text-sm font-semibold">{t.googlePlay}</div>
                  </div>
                </div>
              </Button>
              {/* ... các nút khác ... */}
            </div>
          </div>
        </div>

        {/* HÀNG 2 */}
        <div className="pt-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          
          {/* Social Icons */}
          <div className="flex items-center space-x-4">
            {/* ... giữ nguyên social icons ... */}
          </div>

          {/* Language Selector */}
          <div className="relative inline-block">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
              <Globe className="w-4 h-4" />
              <span>{t.language}</span>
            </div>
            <select 
              className="bg-slate-800 border border-slate-700 text-slate-300 px-4 py-2 rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 w-48"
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