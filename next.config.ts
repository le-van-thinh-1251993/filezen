// next.config.js
import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Pin Turbopack root to this project to avoid picking parent lockfiles
  turbopack: {
    root: path.join(__dirname),
  },
  // Webpack configuration - merge all webpack settings
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Client-side: ignore Puppeteer and configure transformers
      config.resolve.fallback = {
        ...config.resolve.fallback,
        puppeteer: false,
        fs: false,
        path: false,
        crypto: false,
      };
      
      // Handle @xenova/transformers for client-side
      // Make it external or handle it properly
      config.resolve.alias = {
        ...config.resolve.alias,
        '@xenova/transformers': require.resolve('@xenova/transformers'),
      };
    } else {
      // Server-side: make Puppeteer optional and ignore pdfjs-dist worker files
      config.externals = config.externals || [];
      config.externals.push({
        puppeteer: "commonjs puppeteer",
      });
      
      // Ignore pdfjs-dist worker files in server-side builds
      config.resolve.alias = {
        ...config.resolve.alias,
        'pdfjs-dist/build/pdf.worker.min.mjs': false,
        'pdfjs-dist/build/pdf.worker.min.js': false,
        'pdfjs-dist/build/pdf.worker.mjs': false,
        'pdfjs-dist/build/pdf.worker.js': false,
      };
    }
    return config;
  },
};

export default nextConfig;
// Xóa withNextIntl wrapper