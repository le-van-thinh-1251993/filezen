"use client";

import React, { useId, useState, useEffect } from "react";
import { useTheme } from "next-themes";

interface FilezenLogoProps {
  className?: string;
  animated?: boolean;
  forceLight?: boolean; // Force white text (for dark backgrounds like footer)
}

export function FilezenLogo({ className = "", animated = false, forceLight = false }: FilezenLogoProps) {
  const gradientId = useId();
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  // Detect dark mode - ưu tiên resolvedTheme (từ system) nếu có
  // Default to light mode để tránh hydration mismatch
  const isDark = mounted && (resolvedTheme === "dark" || theme === "dark");
  
  // Màu text: forceLight = trắng, dark mode = trắng, light mode = đen
  const textColor = forceLight ? "#F8FAFC" : (isDark ? "#F8FAFC" : "#0F172A");
  
  // Path d cho chữ Z - dùng string không có newline để tránh hydration mismatch
  const zPath = "M 8 0 L 58 0 C 63 0, 66 3, 66 8 C 66 11, 64 14, 60 18 L 22 56 C 19 59, 18 61, 18 64 L 18 66 L 60 66 C 65 66, 68 69, 68 74 C 68 79, 65 82, 60 82 L 10 82 C 5 82, 2 79, 2 74 C 2 71, 4 68, 8 64 L 46 26 C 49 23, 50 21, 50 18 L 50 16 L 8 16 C 3 16, 0 13, 0 8 C 0 3, 3 0, 8 0 Z";
  
  const logoSvg = animated ? (
    <svg height="42" viewBox="0 0 240 80" xmlns="http://www.w3.org/2000/svg" style={{ display: "block" }} className={className}>
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6">
            <animate
              attributeName="stop-color"
              values="#3B82F6;#14B8A6;#3B82F6"
              dur="1.8s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="100%" stopColor="#14B8A6">
            <animate
              attributeName="stop-color"
              values="#14B8A6;#3B82F6;#14B8A6"
              dur="1.8s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>

      {/* file */}
      <text
        x="8"
        y="62"
        fontSize="56"
        fill={textColor}
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        fontWeight="800"
        letterSpacing="-5"
      >
        file
      </text>

      {/* Z — đè nhẹ vào file + nâng cao */}
      <g transform="translate(96, -2)">
        <path
          d={zPath}
          fill={`url(#${gradientId})`}
        />
      </g>

      {/* en — kéo sát vào Z */}
      <text
        x="154"
        y="62"
        fontSize="56"
        fill={textColor}
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        fontWeight="800"
        letterSpacing="-5"
      >
        en
      </text>
    </svg>
  ) : (
    <svg height="42" viewBox="0 0 240 80" xmlns="http://www.w3.org/2000/svg" style={{ display: "block" }} className={className}>
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#14B8A6" />
        </linearGradient>
      </defs>

      {/* file */}
      <text
        x="8"
        y="62"
        fontSize="56"
        fill={textColor}
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        fontWeight="800"
        letterSpacing="-5"
      >
        file
      </text>

      {/* Z — đè nhẹ vào file + nâng cao */}
      <g transform="translate(96, -2)">
        <path
          d={zPath}
          fill={`url(#${gradientId})`}
        />
      </g>

      {/* en — kéo sát vào Z */}
      <text
        x="154"
        y="62"
        fontSize="56"
        fill={textColor}
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        fontWeight="800"
        letterSpacing="-5"
      >
        en
      </text>
    </svg>
  );

  return logoSvg;
}


