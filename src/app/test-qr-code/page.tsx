'use client';

import { useState } from 'react';
import { ProcessingProgress } from '@/components/client-processing/ProcessingProgress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function QRCodeTestPage() {
    const [data, setData] = useState('');
    const [size, setSize] = useState(256);
    const [errorLevel, setErrorLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
    const [result, setResult] = useState<string | null>(null);
    const [progress, setProgress] = useState<any>(null);
    const [processing, setProcessing] = useState(false);

    const handleGenerate = async () => {
        if (!data.trim()) {
            alert('Vui lòng nhập dữ liệu');
            return;
        }

        setProcessing(true);
        setResult(null);

        try {
            // Dynamic import
            const { QRCodeProcessor } = await import(
                '@/lib/client-processing/processors/generator'
            );

            const processor = new QRCodeProcessor({
                onProgress: setProgress
            });

            const qrDataUrl = await processor.process({
                data,
                size,
                errorCorrectionLevel: errorLevel,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                }
            });

            setResult(qrDataUrl);
        } catch (error: any) {
            alert(error.message);
        } finally {
            setProcessing(false);
        }
    };

    const handleDownload = () => {
        if (!result) return;

        const a = document.createElement('a');
        a.href = result;
        a.download = 'qrcode.png';
        a.click();
    };

    return (
        <div className="container max-w-4xl py-8">
            <h1 className="text-3xl font-bold mb-6">QR Code Generator (Client-Side Test)</h1>

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Cấu hình QR Code</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="data">Dữ liệu (URL, text, etc.)</Label>
                            <Input
                                id="data"
                                value={data}
                                onChange={(e) => setData(e.target.value)}
                                placeholder="https://example.com"
                            />
                        </div>

                        <div>
                            <Label htmlFor="size">Kích thước (px)</Label>
                            <Input
                                id="size"
                                type="number"
                                value={size}
                                onChange={(e) => setSize(parseInt(e.target.value))}
                                min={128}
                                max={1024}
                            />
                        </div>

                        <div>
                            <Label htmlFor="errorLevel">Mức độ sửa lỗi</Label>
                            <Select value={errorLevel} onValueChange={(v: any) => setErrorLevel(v)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="L">Low (7%)</SelectItem>
                                    <SelectItem value="M">Medium (15%)</SelectItem>
                                    <SelectItem value="Q">Quartile (25%)</SelectItem>
                                    <SelectItem value="H">High (30%)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                <Button onClick={handleGenerate} disabled={processing} className="w-full">
                    {processing ? 'Đang tạo...' : 'Tạo QR Code'}
                </Button>

                {progress && (
                    <ProcessingProgress {...progress} />
                )}

                {result && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Kết quả</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-center">
                                <img src={result} alt="QR Code" className="border rounded-lg" />
                            </div>
                            <Button onClick={handleDownload} className="w-full">
                                Tải xuống
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
