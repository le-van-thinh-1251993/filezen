'use client';

import { useState } from 'react';
import { ProcessingProgress } from '@/components/client-processing/ProcessingProgress';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function WordCounterTestPage() {
    const [text, setText] = useState('');
    const [result, setResult] = useState<any>(null);
    const [progress, setProgress] = useState<any>(null);
    const [processing, setProcessing] = useState(false);

    const handleCount = async () => {
        if (!text.trim()) {
            alert('Vui lòng nhập văn bản');
            return;
        }

        setProcessing(true);
        setResult(null);

        try {
            // Dynamic import
            const { WordCounterProcessor } = await import(
                '@/lib/client-processing/processors/text'
            );

            const processor = new WordCounterProcessor({
                onProgress: setProgress
            });

            const result = await processor.process(text);
            setResult(result);
        } catch (error: any) {
            alert(error.message);
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="container max-w-4xl py-8">
            <h1 className="text-3xl font-bold mb-6">Word Counter (Client-Side Test)</h1>

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Nhập văn bản</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Nhập hoặc dán văn bản vào đây..."
                            className="min-h-[300px]"
                        />
                    </CardContent>
                </Card>

                <Button onClick={handleCount} disabled={processing} className="w-full">
                    {processing ? 'Đang đếm...' : 'Đếm từ'}
                </Button>

                {progress && (
                    <ProcessingProgress {...progress} />
                )}

                {result && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Kết quả</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                                    <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{result.words}</div>
                                    <div className="text-sm text-muted-foreground">Từ</div>
                                </div>
                                <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                                    <div className="text-3xl font-bold text-green-600 dark:text-green-400">{result.characters}</div>
                                    <div className="text-sm text-muted-foreground">Ký tự</div>
                                </div>
                                <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
                                    <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">{result.sentences}</div>
                                    <div className="text-sm text-muted-foreground">Câu</div>
                                </div>
                                <div className="p-4 bg-orange-50 dark:bg-orange-950 rounded-lg">
                                    <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">{result.paragraphs}</div>
                                    <div className="text-sm text-muted-foreground">Đoạn</div>
                                </div>
                                <div className="p-4 bg-pink-50 dark:bg-pink-950 rounded-lg">
                                    <div className="text-3xl font-bold text-pink-600 dark:text-pink-400">{result.readingTime} phút</div>
                                    <div className="text-sm text-muted-foreground">Thời gian đọc</div>
                                </div>
                                <div className="p-4 bg-indigo-50 dark:bg-indigo-950 rounded-lg">
                                    <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{result.speakingTime} phút</div>
                                    <div className="text-sm text-muted-foreground">Thời gian nói</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
