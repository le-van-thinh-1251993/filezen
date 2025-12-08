"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'vi';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: { [key: string]: string };
}

const translations = {
    en: {
      product: "PRODUCT", home: "Home", features: "Features", pricing: "Pricing", tools: "Tools", faq: "FAQ",
      resources: "RESOURCES", desktopApp: "Desktop App", mobileApp: "Mobile App", api: "API", extensions: "Extensions", tutorials: "Tutorials",
      solutions: "SOLUTIONS", business: "Business", education: "Education", developers: "Developers", nonProfit: "Non-Profit",
      legal: "LEGAL", security: "Security", privacy: "Privacy", terms: "Terms", cookies: "Cookies",
      company: "COMPANY", aboutUs: "About Us", contact: "Contact", blog: "Blog", press: "Press", careers: "Careers",
      getItOn: "GET IT ON", downloadOn: "Download on the", downloadFor: "Download for", googlePlay: "Google Play", appStore: "App Store", microsoftStore: "Microsoft Store", windowsDesktop: "Windows Desktop", mobile: "Mobile",
      language: "Language",
      copyright: `© MultiTool ${new Date().getFullYear()} • All-in-One Toolkit`,
      madeWithLove: "Made with ❤️ for creators worldwide",
      viewAll: "View All →",
      downloadSection: "Downloads",
      dragDrop: "Drag & drop files here, or click to select",
      uploadSingle: "Upload a single file",
      uploadMultiple: "Upload multiple files",
      processing: "Processing...",
      successTitle: "Success!",
      successDescription: "Your file is ready for download.",
      downloadFile: "Download File",
      processAnother: "Process Another"
    },
    vi: {
      product: "SẢN PHẨM", home: "Trang chủ", features: "Tính năng", pricing: "Giá cả", tools: "Công cụ", faq: "FAQ",
      resources: "TÀI NGUYÊN", desktopApp: "Ứng dụng Desktop", mobileApp: "Ứng dụng di động", api: "API", extensions: "Tiện ích mở rộng", tutorials: "Hướng dẫn",
      solutions: "GIẢI PHÁP", business: "Doanh nghiệp", education: "Giáo dục", developers: "Nhà phát triển", nonProfit: "Phi lợi nhuận",
      legal: "PHÁP LÝ", security: "Bảo mật", privacy: "Quyền riêng tư", terms: "Điều khoản", cookies: "Cookies",
      company: "CÔNG TY", aboutUs: "Về chúng tôi", contact: "Liên hệ", blog: "Blog", press: "Báo chí", careers: "Tuyển dụng",
      getItOn: "TẢI VỀ", downloadOn: "Tải trên", downloadFor: "Tải cho", googlePlay: "Google Play", appStore: "App Store", microsoftStore: "Microsoft Store", windowsDesktop: "Windows Desktop", mobile: "Điện thoại",
      language: "Ngôn ngữ",
      copyright: `© MultiTool ${new Date().getFullYear()} • Bộ công cụ đa năng`,
      madeWithLove: "Được tạo bằng ❤️ cho các nhà sáng tạo toàn cầu",
      viewAll: "Xem tất cả →",
      downloadSection: "Tải xuống",
      dragDrop: "Kéo & thả tệp vào đây, hoặc nhấn để chọn",
      uploadSingle: "Tải lên một tệp duy nhất",
      uploadMultiple: "Tải lên nhiều tệp",
      processing: "Đang xử lý...",
      successTitle: "Thành công!",
      successDescription: "Tệp của bạn đã sẵn sàng để tải xuống.",
      downloadFile: "Tải tệp",
      processAnother: "Xử lý tệp khác"
    }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const savedLanguage = localStorage.getItem('language');
      if (savedLanguage && ['en', 'vi'].includes(savedLanguage)) {
        return savedLanguage as Language;
      }
    }
    return 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = translations[language];

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}