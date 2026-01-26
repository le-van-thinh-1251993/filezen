"use client";

import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useLanguage } from "@/components/language-context";
import { WordCounterProcessor, type WordCountResult } from "@/lib/client-processing/processors/text/word-counter";

export default function WordCounterPage() {
  const [result, setResult] = useState<WordCountResult | null>(null);
  const [processing, setProcessing] = useState(false);
  const { t } = useLanguage();

  const handleTextInput = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const text = formData.get('text') as string;

    if (!text || text.trim().length === 0) {
      return;
    }

    setProcessing(true);
    try {
      const processor = new WordCounterProcessor();
      const res = await processor.process(text);
      setResult(res);
    } catch {
      setResult(null);
    } finally {
      setProcessing(false);
    }
  };

  const formatResult = (res: WordCountResult): string => {
    return `📊 Word Counter Results

📝 Basic Counts:
   Words: ${res.words.toLocaleString()}
   Characters (with spaces): ${res.characters.toLocaleString()}
   Characters (no spaces): ${res.charactersNoSpaces.toLocaleString()}
   Sentences: ${res.sentences.toLocaleString()}
   Paragraphs: ${res.paragraphs.toLocaleString()}

⏱️ Time Estimates:
   Reading time: ${res.readingTime} min (at 200 words/min)
   Speaking time: ${res.speakingTime} min (at 130 words/min)`;
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-3xl">
      <div className="space-y-4">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">{t['tools.text.wordCounter.title'] || 'Word Counter'}</h1>
          <p className="text-muted-foreground">
            Count words, characters, sentences and get reading time estimates
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleTextInput} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="text">{t['ui.label.enterText'] || 'Enter your text'}</Label>
                <Textarea
                  id="text"
                  name="text"
                  placeholder={t['ui.placeholder.typeOrPaste'] || 'Type or paste your text here...'}
                  className="min-h-[180px] font-mono text-sm"
                  disabled={processing}
                />
              </div>
              <button
                type="submit"
                disabled={processing}
                className="w-full inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
              >
                {processing ? 'Processing...' : (t['tools.text.wordCounter.submit'] || 'Count Words')}
              </button>
            </form>

            <div className="mt-6 relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or upload a file</span>
              </div>
            </div>

            <div className="mt-6">
              <ToolLayout
                title=""
                description=""
                accept={{
                  "text/plain": [".txt"],
                  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
                  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
                  "application/vnd.ms-excel": [".xls"],
                  "application/pdf": [".pdf"],
                }}
                actionEndpoint="/api/text/word-counter"
                submitButtonText={t['tools.text.wordCounter.submit'] || 'Count Words'}
                multiple={false}
                onSuccess={(data) => {
                  if (data.result) {
                    setResult(data.result as WordCountResult);
                  } else if (data.error) {
                    console.error("Word counter error:", data.error);
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>

        {result && (
          <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
            <CardContent className="pt-6">
              <pre className="whitespace-pre-wrap font-mono text-sm leading-loose text-gray-900 dark:text-gray-100">
                {formatResult(result)}
              </pre>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
