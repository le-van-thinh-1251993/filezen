# 🎨 FILEZEN — HOMEPAGE DESIGN SPECIFICATIONS

Tài liệu chi tiết về thiết kế homepage chính thức của website Filezen - iLovePDF-style nhưng ngầu hơn, sạch hơn, tech hơn.

---

## 🎯 Tổng Quan

**Brand Name:** Filezen  
**Page Type:** Homepage chính thức (route "/")  
**Vibe:** Giống iLovePDF về flow, nhưng ít màu hơn – sạch hơn – tech hơn  
**Target Audience:** Dân IT + user thường đều dùng được

---

## 🟦 HEADER

### Logo
- **Icon:** File icon bo góc
- **Góc phải file:** "Tan" thành chữ **Z**
- **Typography:** 
  - Chữ "file" → thường
  - Chữ "zen" → **đậm**

### Layout
- Logo bên trái
- Menu navigation (nếu có)
- Nút "Pricing" bên phải
- Nút "Login" bên phải

---

## 🟩 HERO SECTION (CỰC QUAN TRỌNG)

### Slogan Chính ⭐⭐⭐⭐⭐
```
Handle files. Stay zen.
```

### Sub Text
```
Convert, compress, merge, and edit your files — fast, clean, no stress.
```

### Call-to-Action Buttons
1. **[ Select files ]** - Primary button
2. **[ Try PDF tools → ]** - Secondary button với arrow icon

### Trust Indicators (Dòng nhỏ phía dưới)
```
No signup required • Free tools • Secure processing
```

### Design Notes
- 👉 **Nhìn phát là hiểu:** vào làm việc liền, không drama
- Layout: Centered, spacious
- Typography: Large, bold headline
- Spacing: Generous padding

---

## 🟨 TOOLS GRID (Trái tim giống iLovePDF)

### Grid Layout
- **6 Tools hiển thị:**
  1. [ Merge PDF ]
  2. [ Compress PDF ]
  3. [ PDF to Word ]
  4. [ Word to PDF ]
  5. [ Image to PDF ]
  6. [ Edit PDF ]

### Card Design
- **Hover Effect:**
  - Card nổi nhẹ (elevation)
  - Icon rung rất nhẹ (0.2s animation)
- **Text phụ:** "Done in seconds"
- **Styling:**
  - Rounded corners
  - Clean borders
  - Subtle shadows
  - Icon + Title + Description

---

## 🧠 WHY FILEZEN (Khác gì đối thủ)

### Layout: 3 Cột

#### ⚡ Fast
- **Icon:** Lightning bolt
- **Title:** Fast
- **Description:** Optimized processing. No waiting screens.

#### 🧘 Calm
- **Icon:** Meditation/zen icon
- **Title:** Calm
- **Description:** Clean interface. No ads screaming at you.

#### 🔒 Safe
- **Icon:** Lock/shield icon
- **Title:** Safe
- **Description:** Files auto-deleted after processing.

### Design Notes
- Icons: Large, minimal
- Typography: Bold titles, readable descriptions
- Spacing: Equal column widths, generous padding

---

## 🟪 MINI BRAND MOMENT

### Section Design
- **Background:** Nền khác màu (contrast với sections khác)
- **Position:** Ở giữa trang
- **Content:**
  ```
  Your files in. Your stress out.
  ```
- **Typography:** 
  - Chữ to
  - Rất brandable
  - Bold, impactful

### Purpose
- Tạo brand recall
- Break up content flow
- Reinforce brand message

---

## 🟦 FOOTER

### Content Structure
```
Filezen © 2025

PDF Tools · Image Tools · Word Tools

Privacy · Terms · Contact
```

### Design Notes
- Clean, minimal
- Dark background (slate-900)
- Light text
- Organized links

---

## ✅ SLOGAN OPTIONS

### Primary Slogan (Main)
```
Handle files. Stay zen.
```

### Backup Slogans (A/B Test)
1. `Your files. Zero stress.`
2. `Fast file tools, no friction.`

---

## 🎨 COLOR PALETTE

### Primary Colors
- **Blue:** `#2563eb` (Blue 600) - Primary actions
- **Background:** White/Light gray
- **Text:** Dark slate/Black

### Accent Colors
- **Success/Positive:** Green
- **Warning:** Yellow/Orange
- **Error:** Red

### Dark Mode Support
- Background: `#0f172a` (Slate 900)
- Text: `#f8fafc` (Slate 50)
- Cards: `#1e293b` (Slate 800)

---

## 📐 TYPOGRAPHY

### Headings
- **Hero Title:** 
  - Size: `4xl` to `6xl` (responsive)
  - Weight: `900` (Black)
  - Tracking: `tighter`
- **Section Titles:**
  - Size: `3xl`
  - Weight: `bold`
  - Tracking: `tight`

### Body Text
- **Subtitle:**
  - Size: `xl`
  - Weight: `medium`
  - Color: `muted-foreground`
- **Description:**
  - Size: `base` (16px)
  - Weight: `normal`
  - Line height: `relaxed`

### Font Family
- **Primary:** System font stack (sans-serif)
- **Monospace:** For code/technical content

---

## 🎭 ANIMATIONS & INTERACTIONS

### Hover Effects
- **Tool Cards:**
  - Elevation: `hover:shadow-xl`
  - Transform: `hover:-translate-y-1`
  - Border: `hover:border-blue-200`
  - Duration: `300ms`
  - Easing: `ease-in-out`

- **Icons:**
  - Shake animation: `0.2s`
  - Subtle, not distracting

### Transitions
- All interactive elements: `transition-all duration-300`
- Smooth, professional feel

---

## 📱 RESPONSIVE DESIGN

### Breakpoints
- **Mobile:** `< 640px`
  - Single column layout
  - Stacked CTAs
  - Full-width cards
  
- **Tablet:** `640px - 1024px`
  - 2-column grid for tools
  - Adjusted spacing
  
- **Desktop:** `> 1024px`
  - 3-4 column grid for tools
  - Optimal spacing
  - Side-by-side CTAs

---

## 🔧 IMPLEMENTATION NOTES

### Components Needed
1. **Header Component** - Logo + Navigation
2. **Hero Section** - Slogan + CTAs
3. **Tools Grid** - Card components
4. **Why Filezen Section** - 3-column feature cards
5. **Brand Moment Section** - Full-width banner
6. **Footer Component** - Links + Copyright

### File Structure
```
src/
├── app/
│   └── page.tsx (Homepage chính - route "/")
├── components/
│   ├── landing/
│   │   ├── hero-section.tsx
│   │   ├── tools-grid.tsx
│   │   ├── why-filezen.tsx
│   │   └── brand-moment.tsx
│   └── header.tsx (Update logo Filezen)
└── locales/
    ├── en.json (Add new keys)
    └── vi.json (Add new keys)
```

### Internationalization Keys
```json
{
  "landing.hero.slogan": "Handle files. Stay zen.",
  "landing.hero.subtitle": "Convert, compress, merge, and edit your files — fast, clean, no stress.",
  "landing.hero.cta.select": "Select files",
  "landing.hero.cta.try": "Try PDF tools",
  "landing.hero.trust": "No signup required • Free tools • Secure processing",
  "landing.why.fast.title": "Fast",
  "landing.why.fast.description": "Optimized processing. No waiting screens.",
  "landing.why.calm.title": "Calm",
  "landing.why.calm.description": "Clean interface. No ads screaming at you.",
  "landing.why.safe.title": "Safe",
  "landing.why.safe.description": "Files auto-deleted after processing.",
  "landing.brand.moment": "Your files in. Your stress out."
}
```

---

## ✅ CHECKLIST

### Design
- [ ] Logo design (file icon + Z transformation)
- [ ] Hero section layout
- [ ] Tools grid cards
- [ ] Why Filezen icons
- [ ] Brand moment section
- [ ] Footer layout

### Development
- [ ] Update homepage route (src/app/page.tsx)
- [ ] Build hero section component
- [ ] Build tools grid component
- [ ] Build why Filezen component
- [ ] Build brand moment component
- [ ] Add animations
- [ ] Responsive design
- [ ] Dark mode support
- [ ] Internationalization

### Content
- [ ] Finalize slogan
- [ ] Write tool descriptions
- [ ] Add trust indicators
- [ ] Footer links

---

## 🎯 SUCCESS METRICS

### User Experience Goals
- **Clarity:** User hiểu ngay có thể làm gì
- **Speed:** Load nhanh, không lag
- **Trust:** Cảm giác an toàn, professional
- **Action:** Click vào tool ngay

### Conversion Goals
- **Primary:** Click "Select files" hoặc tool card
- **Secondary:** Scroll để xem thêm tools
- **Tertiary:** Click "Try PDF tools"

---

## 📝 NOTES

- **Đây là homepage chính thức:** Route "/" của website Filezen, không phải landing page riêng biệt
- **Vibe tổng thể:** Giống iLovePDF về flow, nhưng ít màu hơn – sạch hơn – tech hơn
- **Target:** Dân IT + user thường đều dùng được
- **Key Message:** Vào làm việc liền, không drama
- **Brand Promise:** Handle files. Stay zen.

---

**Last Updated:** 2025-01-XX  
**Version:** 1.0

