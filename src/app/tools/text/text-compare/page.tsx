"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/components/language-context";
import { FileText, Copy, Check } from "lucide-react";
import { toast } from "sonner";

export default function TextComparePage() {
  const [text1, setText1] = useState("");
  const [text2, setText2] = useState("");
  const [diffs, setDiffs] = useState<Array<[number, string]>>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const { t } = useLanguage();
  const diffComputeRef = useRef<number>(0);

  useEffect(() => {
    const currentCompute = ++diffComputeRef.current;
    if (text1 && text2) {
      // Dynamic import to avoid Turbopack issues
      import("diff-match-patch").then((module) => {
        // Handle different export formats
        const DiffMatchPatch = module.default || (module as any).diff_match_patch || module;
        if (typeof DiffMatchPatch !== 'function') {
          console.error("DiffMatchPatch is not a constructor");
          return;
        }
        const dmp = new DiffMatchPatch();
        const diff = dmp.diff_main(text1, text2);
        dmp.diff_cleanupSemantic(diff);
        // Check if this is still the latest computation
        if (currentCompute === diffComputeRef.current) {
          setDiffs(diff);
        }
      }).catch((error) => {
        console.error("Failed to load diff-match-patch:", error);
      });
    } else {
      setDiffs([]);
    }
  }, [text1, text2]);

  const handleCopy = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      toast.success(t["tools.text.textCompare.messages.copied"] || "Copied to clipboard!");
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error(t["tools.text.textCompare.messages.copyFailed"] || "Failed to copy");
    }
  };

  const getDiffColor = (op: number): string => {
    switch (op) {
      case -1: // Deleted
        return "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 line-through";
      case 1: // Inserted
        return "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300";
      default: // Equal
        return "text-foreground";
    }
  };

  const renderDiff = () => {
    if (diffs.length === 0) {
      return (
        <div className="text-center py-8 text-muted-foreground">
          {t["tools.text.textCompare.messages.enterText"] || "Enter text in both panels to see differences"}
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Original Text */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold">{t["tools.text.textCompare.labels.originalText"] || "Original Text"}</Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCopy(text1, "text1")}
              >
                {copied === "text1" ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className="border rounded-md p-4 bg-muted/30 min-h-[300px] max-h-[500px] overflow-y-auto">
              <div className="whitespace-pre-wrap font-mono text-sm">
                {diffs.map(([op, text], idx) => {
                  if (op === -1 || op === 0) {
                    return (
                      <span key={idx} className={getDiffColor(op)}>
                        {text}
                      </span>
                    );
                  }
                  return null;
                })}
              </div>
            </div>
          </div>

          {/* Modified Text */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold">{t["tools.text.textCompare.labels.modifiedText"] || "Modified Text"}</Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCopy(text2, "text2")}
              >
                {copied === "text2" ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className="border rounded-md p-4 bg-muted/30 min-h-[300px] max-h-[500px] overflow-y-auto">
              <div className="whitespace-pre-wrap font-mono text-sm">
                {diffs.map(([op, text], idx) => {
                  if (op === 1 || op === 0) {
                    return (
                      <span key={idx} className={getDiffColor(op)}>
                        {text}
                      </span>
                    );
                  }
                  return null;
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Unified View */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold">{t["tools.text.textCompare.labels.unifiedView"] || "Unified View"}</Label>
          <div className="border rounded-md p-4 bg-muted/30 min-h-[200px] max-h-[400px] overflow-y-auto">
            <div className="whitespace-pre-wrap font-mono text-sm">
              {diffs.map(([op, text], idx) => {
                if (op === -1) {
                  return (
                    <span
                      key={idx}
                      className="bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 line-through"
                    >
                      {text}
                    </span>
                  );
                } else if (op === 1) {
                  return (
                    <span
                      key={idx}
                      className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                    >
                      {text}
                    </span>
                  );
                } else {
                  return <span key={idx}>{text}</span>;
                }
              })}
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-4 pt-2">
          <div className="text-center p-3 bg-muted/50 rounded-md">
            <div className="text-2xl font-bold text-foreground">
              {diffs.filter(([op]) => op === -1).reduce((sum, [, text]) => sum + text.length, 0)}
            </div>
            <div className="text-xs text-muted-foreground">{t["tools.text.textCompare.labels.charsRemoved"] || "Chars Removed"}</div>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-md">
            <div className="text-2xl font-bold text-foreground">
              {diffs.filter(([op]) => op === 1).reduce((sum, [, text]) => sum + text.length, 0)}
            </div>
            <div className="text-xs text-muted-foreground">{t["tools.text.textCompare.labels.charsAdded"] || "Chars Added"}</div>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-md">
            <div className="text-2xl font-bold text-foreground">
              {diffs.filter(([op]) => op === 0).length}
            </div>
            <div className="text-xs text-muted-foreground">{t["tools.text.textCompare.labels.unchangedBlocks"] || "Unchanged Blocks"}</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            {t["tools.text.textCompare.title"] || "Text Compare Tool"}
          </h1>
          <p className="text-muted-foreground">
            {t["tools.text.textCompare.description"] ||
              "Compare two texts and highlight differences"}
          </p>
        </div>

        <Card>
          <CardContent className="pt-6 space-y-6">
            <Tabs defaultValue="input" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="input">{t["tools.text.textCompare.tabs.input"] || "Input"}</TabsTrigger>
                <TabsTrigger value="result">{t["tools.text.textCompare.tabs.result"] || "Comparison Result"}</TabsTrigger>
              </TabsList>

              <TabsContent value="input" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="text1">{t["tools.text.textCompare.labels.originalText"] || "Original Text"}</Label>
                    <Textarea
                      id="text1"
                      value={text1}
                      onChange={(e) => setText1(e.target.value)}
                      placeholder={t["tools.text.textCompare.placeholders.original"] || "Enter or paste the original text here..."}
                      className="min-h-[300px] font-mono text-sm"
                      onKeyDown={(e) => {
                        // When Tab is pressed, focus on text2 textarea
                        if (e.key === "Tab" && !e.shiftKey) {
                          e.preventDefault();
                          document.getElementById("text2")?.focus();
                        }
                      }}
                    />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{text1.length} {t["ui.characters"] || "characters"}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        tabIndex={-1}
                        onClick={() => {
                          setText1("");
                          toast.success(t["tools.text.textCompare.messages.cleared"] || "Cleared");
                        }}
                      >
                        {t["tools.text.textCompare.buttons.clear"] || "Clear"}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="text2">{t["tools.text.textCompare.labels.modifiedText"] || "Modified Text"}</Label>
                    <Textarea
                      id="text2"
                      value={text2}
                      onChange={(e) => setText2(e.target.value)}
                      placeholder={t["tools.text.textCompare.placeholders.modified"] || "Enter or paste the modified text here..."}
                      className="min-h-[300px] font-mono text-sm"
                      onKeyDown={(e) => {
                        // When Shift+Tab is pressed, focus back on text1 textarea
                        if (e.key === "Tab" && e.shiftKey) {
                          e.preventDefault();
                          document.getElementById("text1")?.focus();
                        }
                      }}
                    />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{text2.length} {t["ui.characters"] || "characters"}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        tabIndex={-1}
                        onClick={() => {
                          setText2("");
                          toast.success(t["tools.text.textCompare.messages.cleared"] || "Cleared");
                        }}
                      >
                        {t["tools.text.textCompare.buttons.clear"] || "Clear"}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      setText1("");
                      setText2("");
                      toast.success(t["tools.text.textCompare.messages.bothCleared"] || "Both texts cleared");
                    }}
                    variant="outline"
                  >
                    {t["tools.text.textCompare.buttons.clearAll"] || "Clear All"}
                  </Button>
                  <Button
                    onClick={async () => {
                      try {
                        const text = await navigator.clipboard.readText();
                        setText1(text);
                        toast.success(t["tools.text.textCompare.messages.pasted"] || "Pasted from clipboard");
                      } catch {
                        toast.error(t["tools.text.textCompare.messages.clipboardFailed"] || "Failed to read clipboard");
                      }
                    }}
                    variant="outline"
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    {t["tools.text.textCompare.buttons.pasteToOriginal"] || "Paste to Original"}
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="result">{renderDiff()}</TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


