// next.config.js
import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Pin Turbopack root to this project to avoid picking parent lockfiles
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
// Xóa withNextIntl wrapper