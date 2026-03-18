// next.config.js
import path from "path";
import type { NextConfig } from "next";

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
  openAnalyzer: false,
});

const nextConfig: NextConfig = {
  reactCompiler: true,
  outputFileTracingIncludes: {
    "/api/video/tiktok": [
      "./node_modules/yt-dlp-exec/bin/**",
      "./node_modules/yt-dlp-exec/src/**",
      "./node_modules/yt-dlp-exec/package.json",
      "./node_modules/yt-dlp-exec/node_modules/**",
    ],
  },
  turbopack: {
    root: path.join(__dirname),
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        puppeteer: false,
        fs: false,
        path: false,
        crypto: false,
      };

      config.resolve.alias = {
        ...config.resolve.alias,
        '@xenova/transformers': require.resolve('@xenova/transformers'),
      };

      // Bundle Optimization for Week 3 Migration
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          default: false,
          vendors: false,
          pdfProcessing: {
            test: /[\\/]node_modules[\\/](pdf-lib|pdfjs-dist)[\\/]/,
            name: 'pdf-processing',
            priority: 20,
            chunks: 'all',
          },
          excelProcessing: {
            test: /[\\/]node_modules[\\/](xlsx)[\\/]/,
            name: 'excel-processing',
            priority: 20,
            chunks: 'all',
          },
          wordProcessing: {
            test: /[\\/]node_modules[\\/](mammoth|docx)[\\/]/,
            name: 'word-processing',
            priority: 20,
            chunks: 'all',
          },
          imageProcessing: {
            test: /[\\/]node_modules[\\/](browser-image-compression|sharp|canvas)[\\/]/,
            name: 'image-processing',
            priority: 20,
            chunks: 'all',
          },
          // Common vendor chunk
          commons: {
            name: 'commons',
            minChunks: 2,
            priority: 10,
          },
        },
      };

    } else {
      config.externals = config.externals || [];
      config.externals.push({
        puppeteer: "commonjs puppeteer",
      });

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

// Auto-fix block removed - using CDN in worker now

export default withBundleAnalyzer(nextConfig);


// Xóa withNextIntl wrapper