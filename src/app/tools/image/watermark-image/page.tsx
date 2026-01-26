"use client";

import { useState, useEffect } from "react";
import { ImagePlus, Upload } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export default function WatermarkImagePage() {
    const { t } = useLanguage();
    const [processor, setProcessor] = useState<any>(null);

    const [watermarkType, setWatermarkType] = useState<'text' | 'image'>('text');
    const [text, setText] = useState("Copyright 2026");
    const [fontSize, setFontSize] = useState(48);
    const [color, setColor] = useState("#ffffff");
    const [opacity, setOpacity] = useState(0.8);
    const [scale, setScale] = useState(1.0);
    const [position, setPosition] = useState<'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'>('center');
    const [watermarkImage, setWatermarkImage] = useState<File | null>(null);

    useEffect(() => {
        import('@/lib/client-processing/processors/image').then(({ WatermarkImageProcessor }) => {
            setProcessor(new WatermarkImageProcessor());
        });
    }, []);

    if (!processor) return <div className="p-10 text-center">Loading processor...</div>;

    const processOptions = {
        watermarkType,
        text,
        fontSize,
        color,
        opacity,
        scale,
        position,
        watermarkImage
    };

    return (
        <ClientToolLayout
            title={t['tools.image.watermark.title'] || 'Watermark Image'}
            description={t['tools.image.watermark.description'] || 'Add text or image watermarks.'}
            processor={processor}
            processOptions={processOptions}
            accept={{ "image/*": [".png", ".jpg", ".jpeg", ".webp"] }}
            submitButtonText={t['tools.image.watermark.submit'] || 'Add Watermark'}
            submitButtonIcon={ImagePlus}
        >
            <div className="space-y-6 mb-8 p-6 bg-card border rounded-xl shadow-sm">
                <Tabs value={watermarkType} onValueChange={(v) => setWatermarkType(v as any)}>
                    <TabsList className="grid w-full grid-cols-2 mb-4">
                        <TabsTrigger value="text">{t['tools.image.watermark.type.text'] || 'Text Watermark'}</TabsTrigger>
                        <TabsTrigger value="image">{t['tools.image.watermark.type.image'] || 'Image Watermark'}</TabsTrigger>
                    </TabsList>

                    <div className="space-y-4">
                        <TabsContent value="text" className="mt-0 space-y-4">
                            <div className="space-y-2">
                                <Label>{t['tools.image.watermark.textLabel'] || 'Watermark Text'}</Label>
                                <Input value={text} onChange={e => setText(e.target.value)} placeholder={t['tools.image.watermark.textPlaceholder'] || 'Enter watermark text'} />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>{t['tools.image.watermark.colorLabel'] || 'Color'}</Label>
                                    <div className="flex gap-2">
                                        <Input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-12 h-10 p-1 cursor-pointer" />
                                        <Input value={color} onChange={e => setColor(e.target.value)} className="flex-1 font-mono" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>{t['tools.image.watermark.fontSizeLabel'] || 'Font Size'}: {fontSize}px</Label>
                                    <Slider min={12} max={200} step={4} value={[fontSize]} onValueChange={v => setFontSize(v[0])} />
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="image" className="mt-0 space-y-4">
                            <div className="space-y-2">
                                <Label>{t['tools.image.watermark.uploadLabel'] || 'Upload Watermark Image'}</Label>
                                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:bg-muted/50 transition-colors cursor-pointer relative">
                                    <Input
                                        type="file"
                                        accept="image/*"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        onChange={(e) => {
                                            if (e.target.files?.[0]) setWatermarkImage(e.target.files[0]);
                                        }}
                                    />
                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                        <Upload className="h-8 w-8 text-muted-foreground/50" />
                                        <span className="text-sm font-medium">{watermarkImage ? watermarkImage.name : (t['tools.image.watermark.clickToSelect'] || 'Click to select image')}</span>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>
                    </div>
                </Tabs>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t">
                    <div className="space-y-6">
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <Label>{t['tools.image.watermark.opacityLabel'] || 'Opacity'}</Label>
                                <span className="text-sm text-muted-foreground">{Math.round(opacity * 100)}%</span>
                            </div>
                            <Slider min={0.1} max={1} step={0.1} value={[opacity]} onValueChange={v => setOpacity(v[0])} />
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <Label>{t['tools.image.watermark.scaleLabel'] || 'Scale'}</Label>
                                <span className="text-sm text-muted-foreground">{Math.round(scale * 100)}%</span>
                            </div>
                            <Slider min={0.1} max={2} step={0.1} value={[scale]} onValueChange={v => setScale(v[0])} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="block mb-2">{t['tools.image.watermark.positionLabel'] || 'Position'}</Label>
                        <div className="grid grid-cols-2 gap-3 max-w-[240px]">
                            {['top-left', 'top-right', 'center', 'bottom-left', 'bottom-right'].map((pos) => (
                                <Button
                                    key={pos}
                                    variant={position === pos ? "default" : "outline"}
                                    size="sm"
                                    className={`capitalize ${pos === 'center' ? 'col-span-2' : ''}`}
                                    onClick={() => setPosition(pos as any)}
                                >
                                    {pos.replace('-', ' ')}
                                </Button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </ClientToolLayout>
    );
}
