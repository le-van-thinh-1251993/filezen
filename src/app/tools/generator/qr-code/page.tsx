"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useLanguage } from "@/components/language-context";
import { 
  Link, FileText, Mail, Phone, MessageSquare, Wifi, 
  Contact, MapPin, Calendar, Eye, Download, Copy, 
  Image as ImageIcon, Code, Upload, Bookmark, ChevronUp,
  Info
} from "lucide-react";
import { toast } from "sonner";

type QRCodeType = "url" | "text" | "email" | "phone" | "message" | "wifi" | "vcard" | "location" | "event";

interface QRCodeHistory {
  id: string;
  type: QRCodeType;
  data: string;
  qrCode: string;
  timestamp: number;
}

export default function QrCodeGeneratorPage() {
  const { t } = useLanguage();
  
  // QR Code Type
  const [qrType, setQrType] = useState<QRCodeType>("url");
  
  // Data inputs based on type
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [email, setEmail] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [wifiSSID, setWifiSSID] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [wifiSecurity, setWifiSecurity] = useState("WPA");
  const [vcardName, setVcardName] = useState("");
  const [vcardPhone, setVcardPhone] = useState("");
  const [vcardEmail, setVcardEmail] = useState("");
  const [vcardOrg, setVcardOrg] = useState("");
  const [locationLat, setLocationLat] = useState("");
  const [locationLng, setLocationLng] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [eventStart, setEventStart] = useState("");
  const [eventEnd, setEventEnd] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  
  // Customization
  const [foregroundColor, setForegroundColor] = useState("#000000FF");
  const [backgroundColor, setBackgroundColor] = useState("#FFFFFFFF");
  const [size, setSize] = useState(300);
  const [margin, setMargin] = useState(4);
  const [errorCorrection, setErrorCorrection] = useState<"L" | "M" | "Q" | "H">("M");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [addFrame, setAddFrame] = useState(false);
  const [frameText, setFrameText] = useState("");
  
  // Preview
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Batch generation
  const [batchData, setBatchData] = useState("");
  const [batchFileName, setBatchFileName] = useState("qrcode");
  const [showBatch, setShowBatch] = useState(false);
  
  // History
  const [history, setHistory] = useState<QRCodeHistory[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("qrCodeHistory");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Save history to localStorage
  const saveToHistory = (qrData: QRCodeHistory) => {
    const newHistory = [qrData, ...history.slice(0, 9)]; // Keep last 10
    setHistory(newHistory);
    localStorage.setItem("qrCodeHistory", JSON.stringify(newHistory));
  };

  // Build QR data string based on type
  const buildQRData = (): string => {
    switch (qrType) {
      case "url":
        return url || "";
      case "text":
        return text || "";
      case "email":
        return `mailto:${email}${emailSubject ? `?subject=${encodeURIComponent(emailSubject)}` : ""}${emailBody ? `${emailSubject ? "&" : "?"}body=${encodeURIComponent(emailBody)}` : ""}`;
      case "phone":
        return `tel:${phone}`;
      case "message":
        return `sms:${phoneNumber}${message ? `?body=${encodeURIComponent(message)}` : ""}`;
      case "wifi":
        return `WIFI:T:${wifiSecurity};S:${wifiSSID};P:${wifiPassword};;`;
      case "vcard":
        return `BEGIN:VCARD\nVERSION:3.0\nFN:${vcardName}\nTEL:${vcardPhone}\nEMAIL:${vcardEmail}\nORG:${vcardOrg}\nEND:VCARD`;
      case "location":
        return `geo:${locationLat},${locationLng}`;
      case "event":
        return `BEGIN:VEVENT\nSUMMARY:${eventTitle}\nDTSTART:${eventStart}\nDTEND:${eventEnd}\nLOCATION:${eventLocation}\nDESCRIPTION:${eventDescription}\nEND:VEVENT`;
      default:
        return "";
    }
  };

  // Generate QR code
  const generateQRCode = async () => {
    const data = buildQRData();
    if (!data.trim()) {
      toast.error(t['tools.generator.qrCode.errors.noData'] || "Vui lòng nhập dữ liệu");
      return;
    }

    try {
      // Dynamically import QRCode
      const QRCode = (await import("qrcode")).default;
      
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Parse colors
      const fgColor = foregroundColor.substring(0, 7); // Remove alpha if present
      const bgColor = backgroundColor.substring(0, 7);

      // Generate QR code
      await QRCode.toCanvas(canvas, data, {
        width: size,
        margin: margin,
        errorCorrectionLevel: errorCorrection,
        color: {
          dark: fgColor,
          light: bgColor,
        },
      });

      // Add logo if present
      if (logoUrl) {
        const logo = new Image();
        logo.crossOrigin = "anonymous";
        await new Promise((resolve, reject) => {
          logo.onload = resolve;
          logo.onerror = reject;
          logo.src = logoUrl;
        });

        const logoSize = size * 0.2;
        const logoX = (size - logoSize) / 2;
        const logoY = (size - logoSize) / 2;

        // Draw white background for logo
        ctx.fillStyle = bgColor;
        ctx.fillRect(logoX - 5, logoY - 5, logoSize + 10, logoSize + 10);

        ctx.drawImage(logo, logoX, logoY, logoSize, logoSize);
      }

      // Add frame with text if enabled
      if (addFrame && frameText) {
        const framePadding = 40;
        const frameHeight = 60;
        const newCanvas = document.createElement("canvas");
        const newCtx = newCanvas.getContext("2d");
        if (!newCtx) return;

        newCanvas.width = size + framePadding * 2;
        newCanvas.height = size + framePadding * 2 + frameHeight;

        // Draw background
        newCtx.fillStyle = bgColor;
        newCtx.fillRect(0, 0, newCanvas.width, newCanvas.height);

        // Draw QR code
        newCtx.drawImage(canvas, framePadding, framePadding, size, size);

        // Draw frame text
        newCtx.fillStyle = fgColor;
        newCtx.font = "bold 20px Arial";
        newCtx.textAlign = "center";
        newCtx.fillText(frameText, newCanvas.width / 2, size + framePadding + 40);

        setQrCodeDataUrl(newCanvas.toDataURL("image/png"));
      } else {
        setQrCodeDataUrl(canvas.toDataURL("image/png"));
      }

      // Save to history
      saveToHistory({
        id: Date.now().toString(),
        type: qrType,
        data,
        qrCode: canvas.toDataURL("image/png"),
        timestamp: Date.now(),
      });

      toast.success(t['tools.generator.qrCode.success.generated'] || "QR code đã được tạo!");
    } catch (error) {
      console.error("QR generation error:", error);
      toast.error(t['tools.generator.qrCode.errors.downloadError'] || "Lỗi khi tạo QR code");
    }
  };

  // Cleanup logo URL on unmount or when logoUrl changes
  useEffect(() => {
    return () => {
      if (logoUrl) {
        URL.revokeObjectURL(logoUrl);
      }
    };
  }, [logoUrl]);

  // Handle logo upload
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Revoke old URL if exists
      if (logoUrl) {
        URL.revokeObjectURL(logoUrl);
      }
      setLogoFile(file);
      const url = URL.createObjectURL(file);
      setLogoUrl(url);
    }
  };

  // Helper function to generate QR code with all customizations
  const generateQRCodeCanvas = async (includeLogo = true, includeFrame = true): Promise<HTMLCanvasElement> => {
    const QRCode = (await import("qrcode")).default;
    const data = buildQRData();
    const fgColor = foregroundColor.substring(0, 7);
    const bgColor = backgroundColor.substring(0, 7);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not get canvas context");

    // Generate base QR code
    await QRCode.toCanvas(canvas, data, {
      width: size,
      margin: margin,
      errorCorrectionLevel: errorCorrection,
      color: {
        dark: fgColor,
        light: bgColor,
      },
    });

    // Add logo if present and requested
    if (includeLogo && logoUrl) {
      const logo = new Image();
      logo.crossOrigin = "anonymous";
      await new Promise((resolve, reject) => {
        logo.onload = resolve;
        logo.onerror = reject;
        logo.src = logoUrl;
      });

      const logoSize = size * 0.2;
      const logoX = (size - logoSize) / 2;
      const logoY = (size - logoSize) / 2;

      ctx.fillStyle = bgColor;
      ctx.fillRect(logoX - 5, logoY - 5, logoSize + 10, logoSize + 10);
      ctx.drawImage(logo, logoX, logoY, logoSize, logoSize);
    }

    // Add frame if enabled and requested
    if (includeFrame && addFrame && frameText) {
      const framePadding = 40;
      const frameHeight = 60;
      const newCanvas = document.createElement("canvas");
      const newCtx = newCanvas.getContext("2d");
      if (!newCtx) return canvas;

      newCanvas.width = size + framePadding * 2;
      newCanvas.height = size + framePadding * 2 + frameHeight;

      newCtx.fillStyle = bgColor;
      newCtx.fillRect(0, 0, newCanvas.width, newCanvas.height);
      newCtx.drawImage(canvas, framePadding, framePadding, size, size);

      newCtx.fillStyle = fgColor;
      newCtx.font = "bold 20px Arial";
      newCtx.textAlign = "center";
      newCtx.fillText(frameText, newCanvas.width / 2, size + framePadding + 40);

      return newCanvas;
    }

    return canvas;
  };

  // Download functions
  const downloadQR = async (format: "png" | "jpeg" | "svg") => {
    const data = buildQRData();
    if (!data.trim()) {
      toast.error(t['tools.generator.qrCode.errors.noData'] || "Vui lòng nhập dữ liệu");
      return;
    }

    try {
      if (format === "svg") {
        // For SVG, we can't include logo/frame easily, so generate base SVG
        const QRCode = (await import("qrcode")).default;
        const svg = await QRCode.toString(data, {
          type: "svg",
          width: size,
          margin: margin,
          errorCorrectionLevel: errorCorrection,
          color: {
            dark: foregroundColor.substring(0, 7),
            light: backgroundColor.substring(0, 7),
          },
        });

        const blob = new Blob([svg], { type: "image/svg+xml" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `qrcode-${Date.now()}.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success(t['tools.generator.qrCode.success.downloaded']?.replace('{format}', 'SVG') || "Đã tải QR code dạng SVG");
      } else {
        // PNG or JPEG - generate fresh QR code with all customizations
        const QRCode = (await import("qrcode")).default;
        const fgColor = foregroundColor.substring(0, 7);
        const bgColor = backgroundColor.substring(0, 7);

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          toast.error(t['tools.generator.qrCode.errors.canvasError'] || "Lỗi khi tạo canvas");
          return;
        }

        // Generate base QR code
        await QRCode.toCanvas(canvas, data, {
          width: size,
          margin: margin,
          errorCorrectionLevel: errorCorrection,
          color: {
            dark: fgColor,
            light: bgColor,
          },
        });

        // Add logo if present
        if (logoUrl) {
          const logo = new Image();
          logo.crossOrigin = "anonymous";
          await new Promise((resolve, reject) => {
            logo.onload = resolve;
            logo.onerror = reject;
            logo.src = logoUrl;
          });

          const logoSize = size * 0.2;
          const logoX = (size - logoSize) / 2;
          const logoY = (size - logoSize) / 2;

          ctx.fillStyle = bgColor;
          ctx.fillRect(logoX - 5, logoY - 5, logoSize + 10, logoSize + 10);
          ctx.drawImage(logo, logoX, logoY, logoSize, logoSize);
        }

        // Add frame if enabled
        let finalCanvas = canvas;
        if (addFrame && frameText) {
          const framePadding = 40;
          const frameHeight = 60;
          const newCanvas = document.createElement("canvas");
          const newCtx = newCanvas.getContext("2d");
          if (newCtx) {
            newCanvas.width = size + framePadding * 2;
            newCanvas.height = size + framePadding * 2 + frameHeight;

            newCtx.fillStyle = bgColor;
            newCtx.fillRect(0, 0, newCanvas.width, newCanvas.height);
            newCtx.drawImage(canvas, framePadding, framePadding, size, size);

            newCtx.fillStyle = fgColor;
            newCtx.font = "bold 20px Arial";
            newCtx.textAlign = "center";
            newCtx.fillText(frameText, newCanvas.width / 2, size + framePadding + 40);
            finalCanvas = newCanvas;
          }
        }

        // Convert to blob and download
        finalCanvas.toBlob(
          (blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `qrcode-${Date.now()}.${format}`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
              toast.success(t['tools.generator.qrCode.success.downloaded']?.replace('{format}', format.toUpperCase()) || `Đã tải QR code dạng ${format.toUpperCase()}`);
            } else {
              toast.error(t['tools.generator.qrCode.errors.downloadFailed'] || "Lỗi khi tải QR code");
            }
          },
          format === "jpeg" ? "image/jpeg" : "image/png",
          format === "jpeg" ? 0.92 : undefined
        );
      }
    } catch (error) {
      console.error("Download error:", error);
      toast.error(t['tools.generator.qrCode.errors.downloadError'] || "Lỗi khi tải QR code");
    }
  };

  const copyQR = async () => {
    if (!qrCodeDataUrl) {
      toast.error(t['tools.generator.qrCode.errors.noQrCode'] || "Chưa có QR code để sao chép");
      return;
    }

    try {
      const response = await fetch(qrCodeDataUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob }),
      ]);
      toast.success(t['tools.generator.qrCode.success.copied'] || "Đã sao chép QR code vào clipboard");
    } catch (error) {
      console.error("Copy error:", error);
      toast.error(t['tools.generator.qrCode.errors.copyError'] || "Lỗi khi sao chép");
    }
  };

  // Batch generation
  const generateBatch = async () => {
    const lines = batchData.split("\n").filter((line) => line.trim()).slice(0, 100);
    if (lines.length === 0) {
      toast.error(t['tools.generator.qrCode.errors.noData'] || "Vui lòng nhập dữ liệu");
      return;
    }

    toast.info(t['tools.generator.qrCode.info.batchGenerating']?.replace('{count}', lines.length.toString()) || `Đang tạo ${lines.length} QR codes...`);

    const QRCode = (await import("qrcode")).default;
    for (let i = 0; i < lines.length; i++) {
      try {
        const canvas = document.createElement("canvas");
        await QRCode.toCanvas(canvas, lines[i], {
          width: size,
          margin: margin,
          errorCorrectionLevel: errorCorrection,
          color: {
            dark: foregroundColor.substring(0, 7),
            light: backgroundColor.substring(0, 7),
          },
        });

        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${batchFileName}_${i + 1}.png`;
            a.click();
            URL.revokeObjectURL(url);
          }
        }, "image/png");
      } catch (error) {
        console.error(`Error generating QR ${i + 1}:`, error);
      }
    }

    toast.success(t['tools.generator.qrCode.success.batch']?.replace('{count}', lines.length.toString()) || `Đã tạo ${lines.length} QR codes`);
  };

  // Render input fields based on QR type
  const renderInputFields = () => {
    switch (qrType) {
      case "url":
        return (
          <div className="space-y-2">
            <Label>{t['tools.generator.qrCode.inputs.url'] || 'URL'}</Label>
            <Input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={t['tools.generator.qrCode.placeholders.url'] || 'https://example.com'}
            />
          </div>
        );
      case "text":
        return (
          <div className="space-y-2">
            <Label>{t['tools.generator.qrCode.inputs.text'] || 'Văn bản'}</Label>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t['tools.generator.qrCode.placeholders.text'] || 'Nhập văn bản...'}
              rows={4}
            />
          </div>
        );
      case "email":
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.email'] || 'Email'}</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t['tools.generator.qrCode.placeholders.email'] || 'example@email.com'}
              />
            </div>
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.emailSubject'] || 'Tiêu đề (tùy chọn)'}</Label>
              <Input
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Subject"
              />
            </div>
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.emailBody'] || 'Nội dung (tùy chọn)'}</Label>
              <Textarea
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder="Body"
                rows={3}
              />
            </div>
          </div>
        );
      case "phone":
        return (
          <div className="space-y-2">
            <Label>{t['tools.generator.qrCode.inputs.phone'] || 'Số điện thoại'}</Label>
            <Input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t['tools.generator.qrCode.placeholders.phone'] || '+84123456789'}
            />
          </div>
        );
      case "message":
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.phone'] || 'Số điện thoại'}</Label>
              <Input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder={t['tools.generator.qrCode.placeholders.phone'] || '+84123456789'}
              />
            </div>
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.message'] || 'Tin nhắn'}</Label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t['tools.generator.qrCode.placeholders.message'] || 'Nhập tin nhắn...'}
                rows={3}
              />
            </div>
          </div>
        );
      case "wifi":
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.wifiSSID'] || 'SSID (Tên mạng)'}</Label>
              <Input
                value={wifiSSID}
                onChange={(e) => setWifiSSID(e.target.value)}
                placeholder={t['tools.generator.qrCode.placeholders.wifiSSID'] || 'WiFi Network Name'}
              />
            </div>
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.wifiPassword'] || 'Mật khẩu'}</Label>
              <Input
                type="password"
                value={wifiPassword}
                onChange={(e) => setWifiPassword(e.target.value)}
                placeholder="Password"
              />
            </div>
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.wifiSecurity'] || 'Bảo mật'}</Label>
              <Select value={wifiSecurity} onValueChange={setWifiSecurity}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WPA">{t['tools.generator.qrCode.wifiSecurity.WPA'] || 'WPA/WPA2'}</SelectItem>
                  <SelectItem value="WEP">{t['tools.generator.qrCode.wifiSecurity.WEP'] || 'WEP'}</SelectItem>
                  <SelectItem value="nopass">{t['tools.generator.qrCode.wifiSecurity.nopass'] || 'Không mật khẩu'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );
      case "vcard":
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.vcardName'] || 'Tên'}</Label>
              <Input
                value={vcardName}
                onChange={(e) => setVcardName(e.target.value)}
                placeholder={t['tools.generator.qrCode.placeholders.vcardName'] || 'John Doe'}
              />
            </div>
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.vcardPhone'] || 'Điện thoại'}</Label>
              <Input
                type="tel"
                value={vcardPhone}
                onChange={(e) => setVcardPhone(e.target.value)}
                placeholder={t['tools.generator.qrCode.placeholders.phone'] || '+84123456789'}
              />
            </div>
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.vcardEmail'] || 'Email'}</Label>
              <Input
                type="email"
                value={vcardEmail}
                onChange={(e) => setVcardEmail(e.target.value)}
                placeholder={t['tools.generator.qrCode.placeholders.email'] || 'john@example.com'}
              />
            </div>
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.vcardOrg'] || 'Tổ chức (tùy chọn)'}</Label>
              <Input
                value={vcardOrg}
                onChange={(e) => setVcardOrg(e.target.value)}
                placeholder={t['tools.generator.qrCode.placeholders.vcardOrg'] || 'Company Name'}
              />
            </div>
          </div>
        );
      case "location":
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.locationLat'] || 'Vĩ độ'}</Label>
              <Input
                type="number"
                value={locationLat}
                onChange={(e) => setLocationLat(e.target.value)}
                placeholder="10.762622"
              />
            </div>
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.locationLng'] || 'Kinh độ'}</Label>
              <Input
                type="number"
                value={locationLng}
                onChange={(e) => setLocationLng(e.target.value)}
                placeholder="106.660172"
              />
            </div>
          </div>
        );
      case "event":
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.eventTitle'] || 'Tiêu đề sự kiện'}</Label>
              <Input
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder={t['tools.generator.qrCode.placeholders.eventTitle'] || 'Event Title'}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>{t['tools.generator.qrCode.inputs.eventStart'] || 'Bắt đầu'}</Label>
                <Input
                  type="datetime-local"
                  value={eventStart}
                  onChange={(e) => setEventStart(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>{t['tools.generator.qrCode.inputs.eventEnd'] || 'Kết thúc'}</Label>
                <Input
                  type="datetime-local"
                  value={eventEnd}
                  onChange={(e) => setEventEnd(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.eventLocation'] || 'Địa điểm'}</Label>
              <Input
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
                placeholder={t['tools.generator.qrCode.placeholders.eventLocation'] || 'Location'}
              />
            </div>
            <div className="space-y-2">
              <Label>{t['tools.generator.qrCode.inputs.eventDescription'] || 'Mô tả (tùy chọn)'}</Label>
              <Textarea
                value={eventDescription}
                onChange={(e) => setEventDescription(e.target.value)}
                placeholder={t['tools.generator.qrCode.placeholders.eventDescription'] || 'Description'}
                rows={3}
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const qrTypeButtons = [
    { type: "url" as QRCodeType, labelKey: "tools.generator.qrCode.types.url", icon: Link },
    { type: "text" as QRCodeType, labelKey: "tools.generator.qrCode.types.text", icon: FileText },
    { type: "email" as QRCodeType, labelKey: "tools.generator.qrCode.types.email", icon: Mail },
    { type: "phone" as QRCodeType, labelKey: "tools.generator.qrCode.types.phone", icon: Phone },
    { type: "message" as QRCodeType, labelKey: "tools.generator.qrCode.types.message", icon: MessageSquare },
    { type: "wifi" as QRCodeType, labelKey: "tools.generator.qrCode.types.wifi", icon: Wifi },
    { type: "vcard" as QRCodeType, labelKey: "tools.generator.qrCode.types.vcard", icon: Contact },
    { type: "location" as QRCodeType, labelKey: "tools.generator.qrCode.types.location", icon: MapPin },
    { type: "event" as QRCodeType, labelKey: "tools.generator.qrCode.types.event", icon: Calendar },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight mb-3">
          {t['tools.generator.qrCode.title'] || 'Tạo Mã QR'}
        </h1>
        <p className="text-muted-foreground text-lg max-w-3xl">
          {t['tools.generator.qrCode.description'] || 'Tạo mã QR miễn phí cho URL, văn bản, thông tin liên hệ, thông tin WiFi và nhiều hơn nữa. Tùy chỉnh màu sắc, kích thước và thêm logo.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Input and Configuration */}
        <div className="lg:col-span-2 space-y-6">
          {/* QR Type Selection */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <div className="w-4 h-4 grid grid-cols-2 gap-0.5">
                    <div className="bg-primary"></div>
                    <div className="bg-primary"></div>
                    <div className="bg-primary"></div>
                    <div className="bg-primary"></div>
                  </div>
                </div>
                {t['tools.generator.qrCode.sections.chooseType'] || 'Chọn Loại Mã QR'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                {qrTypeButtons.map(({ type, labelKey, icon: Icon }) => (
                  <Button
                    key={type}
                    type="button"
                    variant={qrType === type ? "default" : "outline"}
                    className={`h-auto py-4 flex flex-col items-center gap-2 ${
                      qrType === type
                        ? "bg-primary text-primary-foreground"
                        : ""
                    }`}
                    onClick={() => setQrType(type)}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs">{t[labelKey] || labelKey}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Data Input */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded">
                  <div className="w-4 h-4 border-2 border-primary rounded-sm"></div>
                </div>
                {t['tools.generator.qrCode.sections.enterData'] || 'Nhập Dữ Liệu'}
              </CardTitle>
            </CardHeader>
            <CardContent>{renderInputFields()}</CardContent>
          </Card>

          {/* Customization */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded">
                  <div className="w-4 h-4 border-2 border-primary rounded"></div>
                </div>
                {t['tools.generator.qrCode.sections.customize'] || 'Tùy Chỉnh'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Colors */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">{t['tools.generator.qrCode.labels.mainColor'] || 'Màu chính'}</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={foregroundColor.substring(0, 7)}
                      onChange={(e) => setForegroundColor(e.target.value + "FF")}
                      className="h-10 w-20 cursor-pointer"
                    />
                    <Input
                      type="text"
                      value={foregroundColor}
                      onChange={(e) => setForegroundColor(e.target.value)}
                      className="flex-1 font-mono text-sm"
                      placeholder="#000000FF"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">{t['tools.generator.qrCode.labels.backgroundColor'] || 'Màu nền'}</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={backgroundColor.substring(0, 7)}
                      onChange={(e) => setBackgroundColor(e.target.value + "FF")}
                      className="h-10 w-20 cursor-pointer"
                    />
                    <Input
                      type="text"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="flex-1 font-mono text-sm"
                      placeholder="#FFFFFFFF"
                    />
                  </div>
                </div>
              </div>

              {/* Size */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-medium">{t['tools.generator.qrCode.labels.size'] || 'Kích thước'}</Label>
                  <span className="text-xs font-semibold px-2 py-0.5 bg-muted rounded">{size}px</span>
                </div>
                <Slider
                  value={[size]}
                  onValueChange={(v) => setSize(v[0])}
                  min={100}
                  max={1000}
                  step={50}
                />
              </div>

              {/* Margin */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-medium">{t['tools.generator.qrCode.labels.margin'] || 'Lề'}</Label>
                  <span className="text-xs font-semibold px-2 py-0.5 bg-muted rounded">{margin}</span>
                </div>
                <Slider
                  value={[margin]}
                  onValueChange={(v) => setMargin(v[0])}
                  min={0}
                  max={10}
                  step={1}
                />
              </div>

              {/* Error Correction */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">{t['tools.generator.qrCode.labels.errorCorrection'] || 'Error correction level'}</Label>
                <Select
                  value={errorCorrection}
                  onValueChange={(v) => setErrorCorrection(v as "L" | "M" | "Q" | "H")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="L">{t['tools.generator.qrCode.errorCorrection.L'] || 'L (~7%)'}</SelectItem>
                    <SelectItem value="M">{t['tools.generator.qrCode.errorCorrection.M'] || 'M (~15%)'}</SelectItem>
                    <SelectItem value="Q">{t['tools.generator.qrCode.errorCorrection.Q'] || 'Q (~25%)'}</SelectItem>
                    <SelectItem value="H">{t['tools.generator.qrCode.errorCorrection.H'] || 'H (~30%)'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Logo */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">{t['tools.generator.qrCode.labels.logo'] || 'Logo'}</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById("logo-upload")?.click()}
                    className="flex-1"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {t['tools.generator.qrCode.buttons.uploadLogo'] || 'Tải Logo Lên'}
                  </Button>
                  {logoUrl && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        // Revoke URL before clearing
                        URL.revokeObjectURL(logoUrl);
                        setLogoFile(null);
                        setLogoUrl(null);
                      }}
                    >
                      ×
                    </Button>
                  )}
                </div>
                <input
                  id="logo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                {logoUrl && (
                  <img
                    src={logoUrl}
                    alt="Logo preview"
                    className="w-20 h-20 object-contain border rounded"
                  />
                )}
              </div>

              {/* Frame with text */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="frame"
                  checked={addFrame}
                  onCheckedChange={(checked) => setAddFrame(checked as boolean)}
                />
                <Label htmlFor="frame" className="cursor-pointer text-sm font-medium">
                  {t['tools.generator.qrCode.labels.addFrame'] || 'Thêm Khung Với Chữ'}
                </Label>
              </div>
              {addFrame && (
                <div className="space-y-2 pl-6">
                  <Input
                    value={frameText}
                    onChange={(e) => setFrameText(e.target.value)}
                    placeholder={t['tools.generator.qrCode.inputs.frameText'] || 'Nhập text cho khung'}
                  />
                </div>
              )}

              {/* Generate Button */}
              <Button onClick={generateQRCode} className="w-full" size="lg">
                {t['tools.generator.qrCode.buttons.generate'] || 'Tạo QR Code'}
              </Button>
            </CardContent>
          </Card>

          {/* Batch Generation */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="p-1.5 bg-primary/10 rounded">
                    <div className="w-4 h-4 border-2 border-primary"></div>
                  </div>
                  {t['tools.generator.qrCode.sections.batch'] || 'Tạo Hàng Loạt'}
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowBatch(!showBatch)}
                >
                  <ChevronUp
                    className={`w-4 h-4 transition-transform ${showBatch ? "" : "rotate-180"}`}
                  />
                </Button>
              </div>
            </CardHeader>
            {showBatch && (
              <CardContent className="space-y-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg flex gap-2">
                  <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-blue-900 dark:text-blue-100">
                    {t['tools.generator.qrCode.batch.info'] || 'Tạo nhiều mã QR cùng lúc. Nhập mỗi dữ liệu trên một dòng (tối đa 100).'}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>{t['tools.generator.qrCode.inputs.batchData'] || 'Danh Sách Dữ Liệu'}</Label>
                  <Textarea
                    value={batchData}
                    onChange={(e) => setBatchData(e.target.value)}
                    placeholder={t['tools.generator.qrCode.placeholders.batchData'] || 'Nhập một mục dữ liệu mỗi dòng'}
                    rows={8}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t['tools.generator.qrCode.inputs.batchFileName'] || 'Tên File Gốc'}</Label>
                  <Input
                    value={batchFileName}
                    onChange={(e) => setBatchFileName(e.target.value)}
                    placeholder={t['tools.generator.qrCode.placeholders.batchFileName'] || 'qrcode'}
                  />
                </div>
                <Button onClick={generateBatch} className="w-full" size="lg">
                  <div className="w-4 h-4 mr-2">⚡</div>
                  {t['tools.generator.qrCode.buttons.generateAll'] || 'Tạo Tất Cả'}
                </Button>
              </CardContent>
            )}
          </Card>
        </div>

        {/* Right Column - Preview and Download */}
        <div className="space-y-6">
          {/* Preview */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Eye className="w-5 h-5" />
                {t['tools.generator.qrCode.sections.preview'] || 'Xem Trước'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {qrCodeDataUrl ? (
                <div className="flex flex-col items-center space-y-4">
                  <div className="p-4 bg-white rounded-lg shadow-lg">
                    <img
                      src={qrCodeDataUrl}
                      alt="QR Code"
                      className="w-full h-auto max-w-xs"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <div className="w-48 h-48 border-2 border-dashed rounded-lg flex items-center justify-center mb-4">
                    <div className="text-center">
                      <div className="w-16 h-16 mx-auto mb-2 grid grid-cols-4 gap-1 opacity-30">
                        {Array.from({ length: 16 }).map((_, i) => (
                          <div key={i} className="bg-current rounded-sm"></div>
                        ))}
                      </div>
                      <p className="text-sm">{t['tools.generator.qrCode.preview.empty'] || 'QR Code sẽ hiển thị ở đây'}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Download */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Download className="w-5 h-5 text-green-600" />
                {t['tools.generator.qrCode.sections.download'] || 'Tải Xuống'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() => downloadQR("png")}
                  disabled={!qrCodeDataUrl}
                  className="border-green-200 hover:bg-green-50"
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  {t['tools.generator.qrCode.buttons.downloadPng'] || 'Tải PNG'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => downloadQR("jpeg")}
                  disabled={!qrCodeDataUrl}
                  className="border-green-200 hover:bg-green-50"
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  {t['tools.generator.qrCode.buttons.downloadJpeg'] || 'Tải JPEG'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => downloadQR("svg")}
                  disabled={!qrCodeDataUrl}
                  className="border-green-200 hover:bg-green-50"
                >
                  <Code className="w-4 h-4 mr-2" />
                  {t['tools.generator.qrCode.buttons.downloadSvg'] || 'Tải SVG'}
                </Button>
                <Button
                  variant="outline"
                  onClick={copyQR}
                  disabled={!qrCodeDataUrl}
                  className="border-green-200 hover:bg-green-50"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  {t['tools.generator.qrCode.buttons.copy'] || 'Sao Chép'}
                </Button>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  if (qrCodeDataUrl) {
                    const data = buildQRData();
                    saveToHistory({
                      id: Date.now().toString(),
                      type: qrType,
                      data,
                      qrCode: qrCodeDataUrl,
                      timestamp: Date.now(),
                    });
                    toast.success(t['tools.generator.qrCode.success.saved'] || "Đã lưu vào lịch sử");
                  }
                }}
                disabled={!qrCodeDataUrl}
                className="w-full border-green-200 hover:bg-green-50"
              >
                <Bookmark className="w-4 h-4 mr-2" />
                {t['tools.generator.qrCode.buttons.saveHistory'] || 'Lưu Vào Lịch Sử'}
              </Button>
            </CardContent>
          </Card>

          {/* History */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full border-2 border-green-600 flex items-center justify-center">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  </div>
                  {t['tools.generator.qrCode.sections.history'] || 'Mã QR Gần Đây'}
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowHistory(!showHistory)}
                >
                  <ChevronUp
                    className={`w-4 h-4 transition-transform ${showHistory ? "" : "rotate-180"}`}
                  />
                </Button>
              </div>
            </CardHeader>
            {showHistory && (
              <CardContent>
                {history.length > 0 ? (
                  <div className="space-y-3">
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-2 border rounded-lg hover:bg-muted cursor-pointer"
                        onClick={() => setQrCodeDataUrl(item.qrCode)}
                      >
                        <img
                          src={item.qrCode}
                          alt="QR Code"
                          className="w-16 h-16 object-contain"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {item.type.toUpperCase()}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {item.data.substring(0, 30)}...
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                    <div className="w-16 h-16 border-2 border-dashed rounded-lg flex items-center justify-center mb-2 opacity-30">
                      <div className="w-8 h-8 border-2 rounded"></div>
                    </div>
                    <p className="text-sm">{t['tools.generator.qrCode.history.empty'] || 'Chưa có QR code nào'}</p>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
