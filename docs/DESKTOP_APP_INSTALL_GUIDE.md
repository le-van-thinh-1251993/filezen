# 📥 Hướng Dẫn Thêm Nút Tải Về Bản Cài Đặt Desktop

Hướng dẫn thêm tính năng cho phép người dùng tải về và cài đặt ứng dụng desktop (PWA hoặc Electron) để sử dụng mà không cần truy cập web.

---

## 🎯 Tổng Quan

Có 2 giải pháp chính:

### Option 1: PWA (Progressive Web App) ⭐ **Khuyến Nghị**
- ✅ **Đơn giản**: Chỉ cần thêm manifest và service worker
- ✅ **Nhanh**: Không cần build thêm
- ✅ **Tự động**: Browser tự detect và hiện nút "Install"
- ⚠️ **Vẫn cần internet**: Hoạt động như web app, nhưng có thể cache offline
- ✅ **Miễn phí**: Không cần server riêng

### Option 2: Electron App
- ✅ **Offline hoàn toàn**: Có thể chạy không cần internet
- ✅ **Native feel**: Giống app desktop thật
- ⚠️ **Phức tạp**: Cần build và package riêng
- ⚠️ **File lớn**: ~100-200MB installer
- ⚠️ **Cần CI/CD**: Tự động build cho Windows/Mac/Linux

---

## 🚀 Option 1: PWA (Progressive Web App) - Khuyến Nghị

### Bước 1: Tạo Manifest File

Tạo file `public/manifest.json`:

```json
{
  "name": "Multi-Tool Online",
  "short_name": "MultiTool",
  "description": "All-in-one file processing toolkit",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#2563eb",
  "orientation": "any",
  "icons": [
    {
      "src": "/icons/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ],
  "categories": ["productivity", "utilities"],
  "screenshots": [],
  "shortcuts": [
    {
      "name": "Compress PDF",
      "short_name": "Compress",
      "description": "Compress PDF files",
      "url": "/tools/pdf/compress",
      "icons": [{ "src": "/icons/icon-192x192.png", "sizes": "192x192" }]
    },
    {
      "name": "Resize Image",
      "short_name": "Resize",
      "description": "Resize images",
      "url": "/tools/image/resize",
      "icons": [{ "src": "/icons/icon-192x192.png", "sizes": "192x192" }]
    }
  ]
}
```

### Bước 2: Tạo Service Worker

Tạo file `public/sw.js`:

```javascript
const CACHE_NAME = 'multitool-v1';
const urlsToCache = [
  '/',
  '/tools',
  '/login',
  '/signup',
  '/manifest.json',
  // Thêm các assets quan trọng
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => response || fetch(event.request))
  );
});

// Activate event - clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
});
```

### Bước 3: Tạo Icons

Tạo các icon sizes trong `public/icons/`:
- `icon-72x72.png`
- `icon-96x96.png`
- `icon-128x128.png`
- `icon-144x144.png`
- `icon-152x152.png`
- `icon-192x192.png`
- `icon-384x384.png`
- `icon-512x512.png`

**Cách tạo icons:**
- Dùng tool online: https://realfavicongenerator.net/
- Hoặc dùng logo hiện tại và resize

### Bước 4: Update Layout để Register Service Worker

Update `src/app/layout.tsx`:

```tsx
// Thêm vào <head>
<link rel="manifest" href="/manifest.json" />
<meta name="theme-color" content="#2563eb" />
<link rel="apple-touch-icon" href="/icons/icon-192x192.png" />

// Thêm script để register service worker (client-side)
```

Tạo file `src/components/pwa-install-prompt.tsx`:

```tsx
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("SW registered:", registration);
        })
        .catch((error) => {
          console.log("SW registration failed:", error);
        });
    }

    // Listen for beforeinstallprompt event
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowPrompt(true);
    };

    window.addEventListener("beforeinstallprompt", handler);

    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setShowPrompt(false);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      console.log("User accepted install prompt");
    }

    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg p-4 max-w-sm z-50">
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-slate-900 dark:text-white">
          Cài đặt ứng dụng
        </h3>
        <button
          onClick={() => setShowPrompt(false)}
          className="text-slate-400 hover:text-slate-600"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
        Cài đặt để sử dụng nhanh hơn và offline!
      </p>
      <Button onClick={handleInstall} className="w-full">
        <Download className="w-4 h-4 mr-2" />
        Cài đặt ngay
      </Button>
    </div>
  );
}
```

### Bước 5: Thêm Component vào Layout

Update `src/app/layout.tsx`:

```tsx
import { PWAInstallPrompt } from "@/components/pwa-install-prompt";

export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#2563eb" />
      </head>
      <body>
        {children}
        <PWAInstallPrompt />
      </body>
    </html>
  );
}
```

### Bước 6: Thêm Nút Download vào Header/Footer

Tạo component `src/components/install-button.tsx`:

```tsx
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Download, Check } from "lucide-react";

export function InstallButton() {
  const [isInstalled, setIsInstalled] = useState(false);
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    // Check if running as PWA
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
      return;
    }

    // Check if installable
    let deferredPrompt: any;
    const handler = (e: Event) => {
      e.preventDefault();
      deferredPrompt = e;
      setShowButton(true);
    };

    window.addEventListener("beforeinstallprompt", handler);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setIsInstalled(true);
      setShowButton(false);
    }
  };

  if (isInstalled) {
    return (
      <Button variant="outline" disabled>
        <Check className="w-4 h-4 mr-2" />
        Đã cài đặt
      </Button>
    );
  }

  if (!showButton) return null;

  return (
    <Button onClick={handleInstall} variant="default">
      <Download className="w-4 h-4 mr-2" />
      Tải về
    </Button>
  );
}
```

Thêm vào header hoặc footer:

```tsx
import { InstallButton } from "@/components/install-button";

// Trong header hoặc footer
<InstallButton />
```

### Bước 7: Update next.config.ts

```typescript
const nextConfig: NextConfig = {
  // ... existing config
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate',
          },
          {
            key: 'Service-Worker-Allowed',
            value: '/',
          },
        ],
      },
    ];
  },
};
```

---

## 🖥️ Option 2: Electron App (Offline Hoàn Toàn)

### Bước 1: Setup Electron

Tạo folder `electron/` và cài đặt:

```bash
mkdir electron
cd electron
npm init -y
npm install electron electron-builder --save-dev
```

### Bước 2: Tạo Electron Main Process

Tạo `electron/main.js`:

```javascript
const { app, BrowserWindow } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, '../public/icons/icon-512x512.png'),
  });

  // Load app
  if (isDev) {
    win.loadURL('http://localhost:3000');
    win.webContents.openDevTools();
  } else {
    win.loadFile(path.join(__dirname, '../out/index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
```

### Bước 3: Tạo Preload Script

Tạo `electron/preload.js`:

```javascript
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  platform: process.platform,
  versions: process.versions,
});
```

### Bước 4: Update package.json

Thêm scripts và build config:

```json
{
  "main": "electron/main.js",
  "scripts": {
    "electron:dev": "NODE_ENV=development electron .",
    "electron:build": "next build && electron-builder",
    "electron:build:win": "next build && electron-builder --win",
    "electron:build:mac": "next build && electron-builder --mac",
    "electron:build:linux": "next build && electron-builder --linux"
  },
  "build": {
    "appId": "com.multitool.app",
    "productName": "Multi-Tool Online",
    "directories": {
      "output": "dist"
    },
    "files": [
      "out/**/*",
      "electron/**/*",
      "package.json"
    ],
    "win": {
      "target": "nsis",
      "icon": "public/icons/icon-512x512.ico"
    },
    "mac": {
      "target": "dmg",
      "icon": "public/icons/icon-512x512.icns"
    },
    "linux": {
      "target": "AppImage",
      "icon": "public/icons/icon-512x512.png"
    }
  }
}
```

### Bước 5: Tạo Download Page

Tạo `src/app/download/page.tsx`:

```tsx
"use client";

import { Button } from "@/components/ui/button";
import { Download, Windows, Apple, Linux } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function DownloadPage() {
  const downloads = [
    {
      platform: "Windows",
      icon: Windows,
      filename: "MultiTool-Setup.exe",
      size: "~150 MB",
      url: "https://github.com/your-repo/releases/latest/download/MultiTool-Setup.exe",
    },
    {
      platform: "macOS",
      icon: Apple,
      filename: "MultiTool.dmg",
      size: "~180 MB",
      url: "https://github.com/your-repo/releases/latest/download/MultiTool.dmg",
    },
    {
      platform: "Linux",
      icon: Linux,
      filename: "MultiTool.AppImage",
      size: "~160 MB",
      url: "https://github.com/your-repo/releases/latest/download/MultiTool.AppImage",
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Tải về Ứng dụng Desktop</h1>
        <p className="text-xl text-muted-foreground">
          Sử dụng offline, không cần internet
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        {downloads.map((item) => (
          <Card key={item.platform} className="text-center">
            <CardHeader>
              <item.icon className="w-16 h-16 mx-auto mb-4 text-blue-600" />
              <CardTitle>{item.platform}</CardTitle>
              <CardDescription>{item.filename}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{item.size}</p>
              <Button asChild className="w-full">
                <a href={item.url} download>
                  <Download className="w-4 h-4 mr-2" />
                  Tải về
                </a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
```

### Bước 6: Setup CI/CD để Build

Tạo `.github/workflows/build-electron.yml`:

```yaml
name: Build Electron App

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]

    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - run: npm install
      - run: npm run build
      - run: npm run electron:build
      
      - uses: actions/upload-artifact@v3
        with:
          name: ${{ matrix.os }}-build
          path: dist/
```

---

## 🎨 Thêm Nút Download vào UI

### Option A: Thêm vào Header/Navbar

Update `src/components/main-nav.tsx`:

```tsx
import { InstallButton } from "@/components/install-button";

// Trong navbar
<div className="flex items-center gap-4">
  <InstallButton />
  {/* Other nav items */}
</div>
```

### Option B: Thêm vào Homepage Hero

Update `src/app/page.tsx`:

```tsx
import { InstallButton } from "@/components/install-button";

// Trong hero section
<div className="mt-10 flex items-center justify-center gap-4">
  <InstallButton />
  <Link href="/tools">
    <Button variant="outline">Khám phá Tools</Button>
  </Link>
</div>
```

### Option C: Banner trên Top

Tạo `src/components/install-banner.tsx`:

```tsx
"use client";

import { useState, useEffect } from "react";
import { X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export function InstallBanner() {
  const [show, setShow] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      return;
    }

    // Check if dismissed before
    if (localStorage.getItem("pwa-install-dismissed")) {
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShow(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShow(false);
    }
  };

  const handleDismiss = () => {
    setShow(false);
    localStorage.setItem("pwa-install-dismissed", "true");
  };

  if (!show) return null;

  return (
    <div className="bg-blue-600 text-white px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Download className="w-5 h-5" />
        <span className="text-sm font-medium">
          Cài đặt ứng dụng để sử dụng nhanh hơn!
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Button
          onClick={handleInstall}
          variant="secondary"
          size="sm"
        >
          Cài đặt
        </Button>
        <button
          onClick={handleDismiss}
          className="text-white hover:text-blue-200"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
```

---

## ✅ Checklist

### PWA Setup
- [ ] Tạo `public/manifest.json`
- [ ] Tạo `public/sw.js` (service worker)
- [ ] Tạo icons (72x72 đến 512x512)
- [ ] Tạo `PWAInstallPrompt` component
- [ ] Tạo `InstallButton` component
- [ ] Update `layout.tsx` để link manifest
- [ ] Update `next.config.ts` cho service worker
- [ ] Test trên Chrome/Edge (PWA support tốt)
- [ ] Test install prompt hiện đúng

### Electron Setup (Optional)
- [ ] Setup Electron project
- [ ] Tạo `electron/main.js`
- [ ] Tạo `electron/preload.js`
- [ ] Update `package.json` với build config
- [ ] Setup CI/CD để build
- [ ] Tạo download page
- [ ] Test build trên Windows/Mac/Linux

---

## 🧪 Testing

### Test PWA:
1. Deploy lên Vercel (HTTPS required)
2. Mở Chrome/Edge
3. Check console: Service Worker registered
4. Check Application tab: Manifest và Service Worker
5. Click "Install" button → App cài đặt
6. Mở app từ desktop → Chạy standalone

### Test Electron:
1. Run `npm run electron:dev` → Test local
2. Run `npm run electron:build` → Build installer
3. Test installer trên Windows/Mac/Linux
4. Check app chạy offline

---

## 📚 Tài Liệu Tham Khảo

- [PWA Guide - MDN](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [Next.js PWA](https://nextjs.org/docs/app/building-your-application/configuring/progressive-web-apps)
- [Electron Docs](https://www.electronjs.org/docs)
- [Electron Builder](https://www.electron.build/)

---

## 💡 Tips

1. **PWA nên dùng HTTPS**: Service Worker chỉ hoạt động trên HTTPS (hoặc localhost)
2. **Icons quan trọng**: Tạo icons đẹp, đủ sizes
3. **Offline support**: Service Worker cache các trang quan trọng
4. **Electron file size**: Dùng electron-builder để optimize size
5. **Auto-update**: Có thể thêm auto-update cho Electron app

---

**Chúc bạn implement thành công! 🚀**

