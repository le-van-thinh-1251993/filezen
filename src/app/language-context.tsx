"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'vi' | 'es' | 'fr' | 'de' | 'ja';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Định nghĩa kiểu cho translations
type TranslationKey = 
  | `footer.${string}`
  | `header.${string}`
  | `common.${string}`
  | `tools.${string}`
  | `page.${string}`
  | `form.${string}`
  | `button.${string}`
  | `message.${string}`
  | `nav.${string}`
  | `category.${string}`;

type TranslationsType = {
  [lang in Language]: {
    [key in TranslationKey]?: string;
  };
};

// Định nghĩa tất cả translations ở đây
const translations: TranslationsType = {
  en: {
    // Footer
    'footer.product': 'PRODUCT',
    'footer.home': 'Home',
    'footer.features': 'Features',
    'footer.pricing': 'Pricing',
    'footer.tools': 'Tools',
    'footer.faq': 'FAQ',
    'footer.resources': 'RESOURCES',
    'footer.desktopApp': 'Desktop App',
    'footer.mobileApp': 'Mobile App',
    'footer.api': 'API',
    'footer.extensions': 'Extensions',
    'footer.tutorials': 'Tutorials',
    'footer.solutions': 'SOLUTIONS',
    'footer.business': 'Business',
    'footer.education': 'Education',
    'footer.developers': 'Developers',
    'footer.nonProfit': 'Non-Profit',
    'footer.legal': 'LEGAL',
    'footer.security': 'Security',
    'footer.privacy': 'Privacy',
    'footer.terms': 'Terms',
    'footer.cookies': 'Cookies',
    'footer.company': 'COMPANY',
    'footer.aboutUs': 'About Us',
    'footer.contact': 'Contact',
    'footer.blog': 'Blog',
    'footer.press': 'Press',
    'footer.careers': 'Careers',
    'footer.getItOn': 'GET IT ON',
    'footer.googlePlay': 'Google Play',
    'footer.appStore': 'App Store',
    'footer.macAppStore': 'Mac App Store',
    'footer.microsoftStore': 'Microsoft Store',
    'footer.language': 'Language',
    'footer.copyright': '© MultiTool {year} • All-in-One Toolkit',
    'footer.madeWithLove': 'Made with ❤️ for creators worldwide',
    
    // Header
    'header.login': 'Login',
    'header.signUp': 'Sign up',
    'header.settings': 'Settings',
    'header.homeMenu': 'Back to Home',
    
    // Common
    'common.download': 'Download',
    'common.upload': 'Upload',
    'common.process': 'Process',
    'common.success': 'Success',
    'common.error': 'Error',
    'common.comingSoon': 'Coming soon',
    
    // Tools
    'tools.mergePdf': 'Merge PDF',
    'tools.splitPdf': 'Split PDF',
    'tools.compressPdf': 'Compress PDF',
    'tools.convertPdf': 'Convert PDF',
    
    // Pages
    'page.home.title': 'Multi-Tool Online',
    'page.home.description': 'Your All-in-One File Toolkit',
    // Tool Pages
    'tools.mergePdf.title': 'Merge PDF',
    'tools.mergePdf.description': 'Combine multiple PDF files into a single document',
    'tools.mergePdf.button': 'Merge PDFs',
    'tools.mergePdf.success': 'PDFs merged successfully!',
    
    'tools.splitPdf.title': 'Split PDF',
    'tools.splitPdf.description': 'Extract specific pages from your PDF file instantly.',
    'tools.splitPdf.button': 'Split PDF',
    
    'tools.compressPdf.title': 'Compress PDF',
    'tools.compressPdf.description': 'Reduce the file size of your PDF while optimizing for maximal quality.',
    'tools.compressPdf.button': 'Compress PDF',
    
    // Form Inputs
    'form.upload': 'Upload Files',
    'form.selectFiles': 'Select Files',
    'form.dragDrop': 'Drag & drop files here, or click to select files',
    'form.maxSize': 'Max file size: 10MB',
    'form.supportedFormats': 'Supported formats: PDF, DOC, PNG, JPG',
    'form.uploadMultiple': 'Upload multiple files',
    'form.uploadSingle': 'Upload a single file',
    'form.split.rangeLabel': 'Page Ranges',
    'form.split.rangeHelper': 'Enter page numbers and/or ranges separated by commas.',
    'form.compress.levelLabel': 'Compression Level',
    'form.compress.levelPlaceholder': 'Select compression level',
    'form.compress.levelRecommended': 'Recommended Compression',
    'form.compress.levelHelper': 'Higher compression reduces file size but may lower quality.',
    
    // Buttons
    'button.download': 'Download',
    'button.process': 'Process',
    'button.reset': 'Reset',
    'button.cancel': 'Cancel',
    'button.save': 'Save',
    'button.processAnother': 'Process Another File',
    
    // Messages
    'message.success': 'Success!',
    'message.error': 'Error!',
    'message.loading': 'Processing...',
    'message.uploading': 'Uploading...',
    'message.downloadReady': 'Your file is ready for download.',
    
    // Navigation
    'nav.home': 'Home',
    'nav.tools': 'Tools',
    'nav.features': 'Features',
    'nav.pricing': 'Pricing',
    
    // Tool Categories
    'category.pdf': 'PDF Tools',
    'category.image': 'Image Tools',
    'category.video': 'Video Tools',
    'category.audio': 'Audio Tools',
  },
  vi: {
    // Footer
    'footer.product': 'SẢN PHẨM',
    'footer.home': 'Trang chủ',
    'footer.features': 'Tính năng',
    'footer.pricing': 'Giá cả',
    'footer.tools': 'Công cụ',
    'footer.faq': 'FAQ',
    'footer.resources': 'TÀI NGUYÊN',
    'footer.desktopApp': 'Ứng dụng Desktop',
    'footer.mobileApp': 'Ứng dụng di động',
    'footer.api': 'API',
    'footer.extensions': 'Tiện ích mở rộng',
    'footer.tutorials': 'Hướng dẫn',
    'footer.solutions': 'GIẢI PHÁP',
    'footer.business': 'Doanh nghiệp',
    'footer.education': 'Giáo dục',
    'footer.developers': 'Nhà phát triển',
    'footer.nonProfit': 'Phi lợi nhuận',
    'footer.legal': 'PHÁP LÝ',
    'footer.security': 'Bảo mật',
    'footer.privacy': 'Quyền riêng tư',
    'footer.terms': 'Điều khoản',
    'footer.cookies': 'Cookies',
    'footer.company': 'CÔNG TY',
    'footer.aboutUs': 'Về chúng tôi',
    'footer.contact': 'Liên hệ',
    'footer.blog': 'Blog',
    'footer.press': 'Báo chí',
    'footer.careers': 'Tuyển dụng',
    'footer.getItOn': 'TẢI VỀ',
    'footer.googlePlay': 'Google Play',
    'footer.appStore': 'App Store',
    'footer.macAppStore': 'Mac App Store',
    'footer.microsoftStore': 'Microsoft Store',
    'footer.language': 'Ngôn ngữ',
    'footer.copyright': '© MultiTool {year} • Bộ công cụ đa năng',
    'footer.madeWithLove': 'Được tạo bằng ❤️ cho các nhà sáng tạo toàn cầu',
    
    // Header
    'header.login': 'Đăng nhập',
    'header.signUp': 'Đăng ký',
    'header.settings': 'Cài đặt',
    'header.homeMenu': 'Về trang chủ',
    
    // Common
    'common.download': 'Tải xuống',
    'common.upload': 'Tải lên',
    'common.process': 'Xử lý',
    'common.success': 'Thành công',
    'common.error': 'Lỗi',
    'common.comingSoon': 'Sắp có',
    
    // Tools
    'tools.mergePdf': 'Gộp PDF',
    'tools.splitPdf': 'Chia PDF',
    'tools.compressPdf': 'Nén PDF',
    'tools.convertPdf': 'Chuyển đổi PDF',
    
    // Pages
    'page.home.title': 'Multi-Tool Online',
    'page.home.description': 'Bộ công cụ đa năng của bạn',
    // Tool Pages
    'tools.mergePdf.title': 'Gộp PDF',
    'tools.mergePdf.description': 'Kết hợp nhiều file PDF thành một tài liệu',
    'tools.mergePdf.button': 'Gộp PDF',
    'tools.mergePdf.success': 'PDF đã được gộp thành công!',
    
    'tools.splitPdf.title': 'Chia PDF',
    'tools.splitPdf.description': 'Trích xuất các trang cụ thể từ tệp PDF của bạn ngay lập tức.',
    'tools.splitPdf.button': 'Chia PDF',
    
    'tools.compressPdf.title': 'Nén PDF',
    'tools.compressPdf.description': 'Giảm kích thước tệp PDF của bạn trong khi tối ưu hóa chất lượng tối đa.',
    'tools.compressPdf.button': 'Nén PDF',
    
    // Form Inputs
    'form.upload': 'Tải lên',
    'form.selectFiles': 'Chọn tệp',
    'form.dragDrop': 'Kéo & thả tệp vào đây, hoặc nhấn để chọn tệp',
    'form.maxSize': 'Kích thước tối đa: 10MB',
    'form.supportedFormats': 'Định dạng hỗ trợ: PDF, DOC, PNG, JPG',
    'form.uploadMultiple': 'Tải lên nhiều tệp',
    'form.uploadSingle': 'Tải lên một tệp duy nhất',
    'form.split.rangeLabel': 'Phạm vi trang',
    'form.split.rangeHelper': 'Nhập số trang và/hoặc phạm vi trang, cách nhau bởi dấu phẩy.',
    'form.compress.levelLabel': 'Mức độ nén',
    'form.compress.levelPlaceholder': 'Chọn mức độ nén',
    'form.compress.levelRecommended': 'Nén được đề xuất',
    'form.compress.levelHelper': 'Nén cao hơn làm giảm kích thước tệp nhưng có thể giảm chất lượng.',
    
    // Buttons
    'button.download': 'Tải xuống',
    'button.process': 'Xử lý',
    'button.reset': 'Đặt lại',
    'button.cancel': 'Hủy',
    'button.save': 'Lưu',
    'button.processAnother': 'Xử lý tệp khác',
    
    // Messages
    'message.success': 'Thành công!',
    'message.error': 'Lỗi!',
    'message.loading': 'Đang xử lý...',
    'message.uploading': 'Đang tải lên...',
    'message.downloadReady': 'Tệp của bạn đã sẵn sàng để tải xuống.',
    
    // Navigation
    'nav.home': 'Trang chủ',
    'nav.tools': 'Công cụ',
    'nav.features': 'Tính năng',
    'nav.pricing': 'Giá cả',
    
    // Tool Categories
    'category.pdf': 'Công cụ PDF',
    'category.image': 'Công cụ Ảnh',
    'category.video': 'Công cụ Video',
    'category.audio': 'Công cụ Âm thanh',
  },
  // Các ngôn ngữ khác với giá trị mặc định trống
  es: {},
  fr: {},
  de: {},
  ja: {},
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string, params?: Record<string, string | number>) => {
    // Lấy text từ translation hiện tại
    const translation = translations[language];
    const englishTranslation = translations.en;
    
    // Sử dụng type assertion để tránh lỗi TypeScript
    const translationKey = key as keyof typeof englishTranslation;
    
    // Tìm text với fallback: current language -> english -> key
    let text = translation?.[translationKey] 
      || englishTranslation[translationKey] 
      || key;
    
    // Thay thế params nếu có
    if (params) {
      Object.entries(params).forEach(([param, value]) => {
        text = text.replace(new RegExp(`\\{${param}\\}`, 'g'), String(value));
      });
    }
    
    return text;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}

// Hàm helper để lấy ngôn ngữ từ localStorage hoặc trình duyệt
export function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  
  const savedLang = localStorage.getItem('language') as Language;
  if (savedLang && Object.keys(translations).includes(savedLang)) {
    return savedLang;
  }
  
  const browserLang = navigator.language.split('-')[0] as Language;
  return Object.keys(translations).includes(browserLang) ? browserLang : 'en';
}

// Hook để sử dụng ngôn ngữ với tự động lưu
export function useLanguageWithPersist() {
  const { language, setLanguage, t } = useLanguage();
  
  const setLanguageWithPersist = (lang: Language) => {
    setLanguage(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('language', lang);
    }
  };
  
  return { language, setLanguage: setLanguageWithPersist, t };
}