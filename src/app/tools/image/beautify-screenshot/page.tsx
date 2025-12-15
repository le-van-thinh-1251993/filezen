"use client";

import { useState, useRef, useEffect } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/components/language-context";
import { Sparkles } from "lucide-react";
import BeautifyPreview from "@/features/image/components/BeautifyPreview";

export default function BeautifyScreenshotPage() {
  const { t } = useLanguage();
  
  // Image state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  
  // Customization settings
  const [borderRadius, setBorderRadius] = useState(12);
  const [enableShadow, setEnableShadow] = useState(true);
  const [shadowBlur, setShadowBlur] = useState(20);
  const [shadowSpread, setShadowSpread] = useState(0);
  const [shadowOffsetX, setShadowOffsetX] = useState(0);
  const [shadowOffsetY, setShadowOffsetY] = useState(10);
  const [shadowColor, setShadowColor] = useState("#000000");
  const [shadowOpacity, setShadowOpacity] = useState(30);
  const [enableBorder, setEnableBorder] = useState(false);
  const [borderWidth, setBorderWidth] = useState(2);
  const [borderColor, setBorderColor] = useState("#000000");
  const [enableBrowserFrame, setEnableBrowserFrame] = useState(false);
  
  // Background settings
  const [backgroundType, setBackgroundType] = useState<"solid" | "gradient">("gradient");
  const [gradientType, setGradientType] = useState<"linear" | "radial">("linear");
  const [gradientColors, setGradientColors] = useState<string[]>(["#667eea", "#764ba2"]);
  const [gradientDirection, setGradientDirection] = useState(135);
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [padding, setPadding] = useState(40);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup function to revoke object URLs
  useEffect(() => {
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [imageUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Revoke old URL if exists
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
      setImageFile(file);
      const url = URL.createObjectURL(file);
      setImageUrl(url);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      // Revoke old URL if exists
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
      setImageFile(file);
      const url = URL.createObjectURL(file);
      setImageUrl(url);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith("image/")) {
        const file = items[i].getAsFile();
        if (file) {
          // Revoke old URL if exists
          if (imageUrl) {
            URL.revokeObjectURL(imageUrl);
          }
          setImageFile(file);
          const url = URL.createObjectURL(file);
          setImageUrl(url);
        }
        break;
      }
    }
  };

  const addGradientColor = () => {
    setGradientColors([...gradientColors, "#000000"]);
  };

  const removeGradientColor = (index: number) => {
    if (gradientColors.length > 1) {
      setGradientColors(gradientColors.filter((_, i) => i !== index));
    }
  };

  const updateGradientColor = (index: number, color: string) => {
    const newColors = [...gradientColors];
    newColors[index] = color;
    setGradientColors(newColors);
  };

  const applyPreset = (preset: "sunset" | "ocean") => {
    if (preset === "sunset") {
      setGradientColors(["#f093fb", "#f5576c"]);
    } else if (preset === "ocean") {
      setGradientColors(["#4facfe", "#00f2fe"]);
    }
  };

  const handleDownload = async () => {
    if (!imageUrl) return;
    
    // Create canvas and apply all effects
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = imageUrl;
    });

    // Calculate dimensions with padding
    const paddingValue = padding;
    const totalWidth = img.width + paddingValue * 2;
    const totalHeight = img.height + paddingValue * 2;
    
    canvas.width = totalWidth;
    canvas.height = totalHeight;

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
          const stop = gradientColors.length > 1 ? index / (gradientColors.length - 1) : 0;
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
          const stop = gradientColors.length > 1 ? index / (gradientColors.length - 1) : 0;
          gradient.addColorStop(stop, color);
        });
        ctx.fillStyle = gradient;
      }
    } else {
      ctx.fillStyle = backgroundColor;
    }
    ctx.fillRect(0, 0, totalWidth, totalHeight);

    // Draw image with effects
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

    // Draw image with border radius
    const x = paddingValue;
    const y = paddingValue;
    const width = img.width;
    const height = img.height;
    
    roundRect(x, y, width, height, borderRadius);
    ctx.clip();
    
    ctx.drawImage(img, x, y, width, height);
    
    // Draw border
    if (enableBorder) {
      ctx.restore();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth;
      roundRect(x, y, width, height, borderRadius);
      ctx.stroke();
    } else {
      ctx.restore();
    }

    // Download
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `beautified-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    }, "image/png");
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "v") {
        // Paste handling is done in onPaste
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="text-center mb-8 space-y-3">
        <h1 className="text-4xl font-bold tracking-tight">
          {t['tools.image.beautify.title'] || 'Làm Đẹp Screenshot'}
        </h1>
        <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
          {t['tools.image.beautify.description'] || 'Làm đẹp screenshot của bạn với background đẹp, shadow, border và browser frame. Công cụ miễn phí để tạo các bản trình bày screenshot ấn tượng.'}
        </p>
      </div>

      <div className="space-y-8">
        {/* Upload/Preview Section */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">{t['tools.image.beautify.sections.preview'] || 'Preview'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!imageUrl ? (
              <div
                className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-16 text-center cursor-pointer hover:border-primary transition-colors bg-muted/30"
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onPaste={handlePaste}
                onClick={() => fileInputRef.current?.click()}
              >
                <Sparkles className="w-20 h-20 mx-auto mb-6 text-primary" />
                <p className="text-xl font-semibold mb-2">{t['tools.image.beautify.upload.dragDrop'] || 'Drag and drop image here'}</p>
                <p className="text-sm text-muted-foreground mb-6">
                  {t['tools.image.beautify.upload.orPaste'] || 'or press Ctrl+V / Cmd+V to paste'}
                </p>
                <Button size="lg" className="px-8">{t['tools.image.beautify.upload.selectFile'] || 'Select File'}</Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <BeautifyPreview
                  imageUrl={imageUrl}
                  borderRadius={borderRadius}
                  enableShadow={enableShadow}
                  shadowBlur={shadowBlur}
                  shadowSpread={shadowSpread}
                  shadowOffsetX={shadowOffsetX}
                  shadowOffsetY={shadowOffsetY}
                  shadowColor={shadowColor}
                  shadowOpacity={shadowOpacity}
                  enableBorder={enableBorder}
                  borderWidth={borderWidth}
                  borderColor={borderColor}
                  backgroundType={backgroundType}
                  gradientType={gradientType}
                  gradientColors={gradientColors}
                  gradientDirection={gradientDirection}
                  backgroundColor={backgroundColor}
                  padding={padding}
                />
                <div className="flex gap-3 pt-4">
                  <Button onClick={handleDownload} className="flex-1" size="lg">
                    {t['tools.image.beautify.buttons.download'] || 'Download'}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      // Revoke URL before clearing
                      if (imageUrl) {
                        URL.revokeObjectURL(imageUrl);
                      }
                      setImageFile(null);
                      setImageUrl(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                  >
                    {t['tools.image.beautify.buttons.selectAnother'] || 'Select Another Image'}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Controls Section - 2 cards side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Tùy Chỉnh */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">{t['tools.image.beautify.sections.customize'] || 'Customize'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Border Radius */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="text-base font-medium">{t['tools.image.beautify.labels.borderRadius'] || 'Border Radius'}</Label>
                  <span className="text-sm font-semibold px-2 py-1 bg-primary/10 text-primary rounded-md">{borderRadius}px</span>
                </div>
                <Slider
                  value={[borderRadius]}
                  onValueChange={(v) => setBorderRadius(v[0])}
                  min={0}
                  max={50}
                  step={1}
                />
              </div>

              {/* Shadow */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="shadow"
                    checked={enableShadow}
                    onCheckedChange={(checked) => setEnableShadow(checked as boolean)}
                  />
                  <Label htmlFor="shadow" className="cursor-pointer">{t['tools.image.beautify.labels.dropShadow'] || 'Drop Shadow'}</Label>
                </div>
                {enableShadow && (
                  <div className="space-y-4 pl-6 border-l-2 border-muted">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <Label className="text-sm font-medium">{t['tools.image.beautify.labels.shadowBlur'] || 'Blur'}</Label>
                        <span className="text-xs font-semibold px-2 py-0.5 bg-muted rounded">{shadowBlur}px</span>
                      </div>
                      <Slider
                        value={[shadowBlur]}
                        onValueChange={(v) => setShadowBlur(v[0])}
                        min={0}
                        max={100}
                        step={1}
                      />
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <Label className="text-sm font-medium">{t['tools.image.beautify.labels.shadowSpread'] || 'Spread'}</Label>
                        <span className="text-xs font-semibold px-2 py-0.5 bg-muted rounded">{shadowSpread}px</span>
                      </div>
                      <Slider
                        value={[shadowSpread]}
                        onValueChange={(v) => setShadowSpread(v[0])}
                        min={-50}
                        max={50}
                        step={1}
                      />
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <Label className="text-sm font-medium">{t['tools.image.beautify.labels.shadowOffsetX'] || 'Offset X'}</Label>
                        <span className="text-xs font-semibold px-2 py-0.5 bg-muted rounded">{shadowOffsetX}px</span>
                      </div>
                      <Slider
                        value={[shadowOffsetX]}
                        onValueChange={(v) => setShadowOffsetX(v[0])}
                        min={-50}
                        max={50}
                        step={1}
                      />
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <Label className="text-sm font-medium">{t['tools.image.beautify.labels.shadowOffsetY'] || 'Offset Y'}</Label>
                        <span className="text-xs font-semibold px-2 py-0.5 bg-muted rounded">{shadowOffsetY}px</span>
                      </div>
                      <Slider
                        value={[shadowOffsetY]}
                        onValueChange={(v) => setShadowOffsetY(v[0])}
                        min={-50}
                        max={50}
                        step={1}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">{t['tools.image.beautify.labels.shadowColor'] || 'Color'}</Label>
                      <Input
                        type="color"
                        value={shadowColor}
                        onChange={(e) => setShadowColor(e.target.value)}
                        className="h-10 w-full cursor-pointer"
                      />
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <Label className="text-sm font-medium">{t['tools.image.beautify.labels.shadowOpacity'] || 'Opacity'}</Label>
                        <span className="text-xs font-semibold px-2 py-0.5 bg-muted rounded">{shadowOpacity}%</span>
                      </div>
                      <Slider
                        value={[shadowOpacity]}
                        onValueChange={(v) => setShadowOpacity(v[0])}
                        min={0}
                        max={100}
                        step={1}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Border */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="border"
                  checked={enableBorder}
                  onCheckedChange={(checked) => setEnableBorder(checked as boolean)}
                />
                <Label htmlFor="border" className="cursor-pointer">{t['tools.image.beautify.labels.border'] || 'Border'}</Label>
              </div>
              {enableBorder && (
                <div className="space-y-4 pl-6 border-l-2 border-muted">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <Label className="text-sm font-medium">{t['tools.image.beautify.labels.borderWidth'] || 'Width'}</Label>
                      <span className="text-xs font-semibold px-2 py-0.5 bg-muted rounded">{borderWidth}px</span>
                    </div>
                    <Slider
                      value={[borderWidth]}
                      onValueChange={(v) => setBorderWidth(v[0])}
                      min={1}
                      max={20}
                      step={1}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">{t['tools.image.beautify.labels.borderColor'] || 'Color'}</Label>
                    <Input
                      type="color"
                      value={borderColor}
                      onChange={(e) => setBorderColor(e.target.value)}
                      className="h-10 w-full cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {/* Browser Frame */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="browserFrame"
                  checked={enableBrowserFrame}
                  onCheckedChange={(checked) => setEnableBrowserFrame(checked as boolean)}
                />
                <Label htmlFor="browserFrame" className="cursor-pointer">{t['tools.image.beautify.labels.browserFrame'] || 'Browser Frame'}</Label>
              </div>
            </CardContent>
          </Card>

          {/* Background */}
          <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">{t['tools.image.beautify.sections.background'] || 'Background'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>{t['tools.image.beautify.labels.backgroundType'] || 'Background Type'}</Label>
                <Select
                  value={backgroundType}
                  onValueChange={(v) => setBackgroundType(v as "solid" | "gradient")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="solid">{t['tools.image.beautify.backgroundTypes.solid'] || 'Solid'}</SelectItem>
                    <SelectItem value="gradient">{t['tools.image.beautify.backgroundTypes.gradient'] || 'Gradient'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {backgroundType === "gradient" && (
                <>
                  <div className="space-y-2">
                    <Label>{t['tools.image.beautify.labels.gradientType'] || 'Gradient Type'}</Label>
                    <Select
                      value={gradientType}
                      onValueChange={(v) => setGradientType(v as "linear" | "radial")}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="linear">{t['tools.image.beautify.gradientTypes.linear'] || 'Linear'}</SelectItem>
                        <SelectItem value="radial">{t['tools.image.beautify.gradientTypes.radial'] || 'Radial'}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>{t['tools.image.beautify.labels.gradientColors'] || 'Colors'}</Label>
                    <div className="space-y-2">
                      {gradientColors.map((color, index) => (
                        <div key={index} className="flex gap-2 items-center">
                          <Input
                            type="color"
                            value={color}
                            onChange={(e) => updateGradientColor(index, e.target.value)}
                            className="h-10 flex-1"
                          />
                          {gradientColors.length > 1 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => removeGradientColor(index)}
                            >
                              ×
                            </Button>
                          )}
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={addGradientColor}
                        className="w-full"
                      >
                        + {t['tools.image.beautify.labels.addColor'] || 'Add Color'}
                      </Button>
                    </div>
                  </div>

                  {gradientType === "linear" && (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <Label className="text-sm font-medium">{t['tools.image.beautify.labels.gradientDirection'] || 'Direction'}</Label>
                        <span className="text-xs font-semibold px-2 py-0.5 bg-muted rounded">{gradientDirection}°</span>
                      </div>
                      <Slider
                        value={[gradientDirection]}
                        onValueChange={(v) => setGradientDirection(v[0])}
                        min={0}
                        max={360}
                        step={1}
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>{t['tools.image.beautify.labels.presets'] || 'Presets'}</Label>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => applyPreset("sunset")}
                        className="flex-1"
                      >
                        {t['tools.image.beautify.presets.sunset'] || 'Sunset'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => applyPreset("ocean")}
                        className="flex-1"
                      >
                        {t['tools.image.beautify.presets.ocean'] || 'Ocean'}
                      </Button>
                    </div>
                  </div>
                </>
              )}

              {backgroundType === "solid" && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">{t['tools.image.beautify.labels.backgroundColor'] || 'Color'}</Label>
                  <Input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
                    className="h-10 w-full cursor-pointer"
                  />
                </div>
              )}

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-medium">Padding</Label>
                  <span className="text-xs font-semibold px-2 py-0.5 bg-muted rounded">{padding}px</span>
                </div>
                <Slider
                  value={[padding]}
                  onValueChange={(v) => setPadding(v[0])}
                  min={0}
                  max={200}
                  step={5}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
