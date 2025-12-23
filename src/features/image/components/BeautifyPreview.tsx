"use client";

import { useEffect, useRef } from "react";

interface BeautifyPreviewProps {
  imageUrl: string;
  borderRadius: number;
  enableShadow: boolean;
  shadowBlur: number;
  shadowSpread: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  shadowColor: string;
  shadowOpacity: number;
  enableBorder: boolean;
  borderWidth: number;
  borderColor: string;
  backgroundType: "solid" | "gradient";
  gradientType: "linear" | "radial";
  gradientColors: string[];
  gradientDirection: number;
  backgroundColor: string;
  padding: number;
}

export default function BeautifyPreview({
  imageUrl,
  borderRadius,
  enableShadow,
  shadowBlur,
  shadowSpread,
  shadowOffsetX,
  shadowOffsetY,
  shadowColor,
  shadowOpacity,
  enableBorder,
  borderWidth,
  borderColor,
  backgroundType,
  gradientType,
  gradientColors,
  gradientDirection,
  backgroundColor,
  padding,
}: BeautifyPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    // Only set crossOrigin for external URLs, not blob URLs
    if (!imageUrl.startsWith("blob:")) {
      img.crossOrigin = "anonymous";
    }

    img.onerror = () => {
      console.error("Failed to load image for preview");
      // Clear canvas on error
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#f3f4f6";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#6b7280";
        ctx.font = "14px Arial";
        ctx.textAlign = "center";
        ctx.fillText("Failed to load image", canvas.width / 2, canvas.height / 2);
      }
    };

    img.onload = () => {
      // Calculate dimensions
      const containerWidth = container.clientWidth;
      const maxWidth = containerWidth - 40; // Some margin
      
      let displayWidth = img.width;
      let displayHeight = img.height;
      
      if (displayWidth > maxWidth) {
        const ratio = maxWidth / displayWidth;
        displayWidth = maxWidth;
        displayHeight = img.height * ratio;
      }

      const paddingValue = padding;
      const totalWidth = displayWidth + paddingValue * 2;
      const totalHeight = displayHeight + paddingValue * 2;

      canvas.width = totalWidth;
      canvas.height = totalHeight;

      // Clear canvas
      ctx.clearRect(0, 0, totalWidth, totalHeight);

      // Draw background
      if (backgroundType === "gradient") {
        if (gradientType === "linear") {
          const angle = (gradientDirection * Math.PI) / 180;
          const centerX = totalWidth / 2;
          const centerY = totalHeight / 2;
          const length = Math.sqrt(totalWidth ** 2 + totalHeight ** 2) / 2;
          const x1 = centerX - length * Math.cos(angle);
          const y1 = centerY - length * Math.sin(angle);
          const x2 = centerX + length * Math.cos(angle);
          const y2 = centerY + length * Math.sin(angle);
          
          const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
          gradientColors.forEach((color, index) => {
            const stop = index / (gradientColors.length - 1 || 1);
            gradient.addColorStop(stop, color);
          });
          ctx.fillStyle = gradient;
        } else {
          const gradient = ctx.createRadialGradient(
            totalWidth / 2,
            totalHeight / 2,
            0,
            totalWidth / 2,
            totalHeight / 2,
            Math.max(totalWidth, totalHeight) / 2
          );
          gradientColors.forEach((color, index) => {
            const stop = index / (gradientColors.length - 1 || 1);
            gradient.addColorStop(stop, color);
          });
          ctx.fillStyle = gradient;
        }
      } else {
        ctx.fillStyle = backgroundColor;
      }
      ctx.fillRect(0, 0, totalWidth, totalHeight);

      // Draw image with effects
      const x = paddingValue;
      const y = paddingValue;

      ctx.save();

      // Apply shadow
      if (enableShadow) {
        const opacityHex = Math.round((shadowOpacity / 100) * 255)
          .toString(16)
          .padStart(2, "0");
        ctx.shadowBlur = shadowBlur;
        ctx.shadowOffsetX = shadowOffsetX;
        ctx.shadowOffsetY = shadowOffsetY;
        ctx.shadowColor = shadowColor + opacityHex;
      }

      // Helper function for rounded rectangle
      const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
      };

      // Draw image with border radius
      roundRect(x, y, displayWidth, displayHeight, borderRadius);
      ctx.clip();

      ctx.drawImage(img, x, y, displayWidth, displayHeight);

      // Draw border
      if (enableBorder) {
        ctx.restore();
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = borderWidth;
        roundRect(x, y, displayWidth, displayHeight, borderRadius);
        ctx.stroke();
      } else {
        ctx.restore();
      }
    };

    img.src = imageUrl;
  }, [
    imageUrl,
    borderRadius,
    enableShadow,
    shadowBlur,
    shadowSpread,
    shadowOffsetX,
    shadowOffsetY,
    shadowColor,
    shadowOpacity,
    enableBorder,
    borderWidth,
    borderColor,
    backgroundType,
    gradientType,
    gradientColors,
    gradientDirection,
    backgroundColor,
    padding,
  ]);

  return (
    <div ref={containerRef} className="w-full flex justify-center">
      <canvas
        ref={canvasRef}
        className="max-w-full h-auto rounded-lg shadow-lg"
        style={{ display: "block" }}
      />
    </div>
  );
}





