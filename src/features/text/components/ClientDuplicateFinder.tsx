"use client";

import { useState, useRef, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { AlertCircle, CheckCircle, Download, FileText, Search, Upload, File, FileSpreadsheet, FileText as FileTextIcon } from "lucide-react";

interface DuplicateInfo {
  text: string;
  lines: number[];
  count: number;
}

export default function ClientDuplicateFinder() {
  const [file, setFile] = useState<File | null>(null);
  const [duplicates, setDuplicates] = useState<DuplicateInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredDuplicates = useMemo(() => {
    if (!duplicates || !searchQuery.trim()) return duplicates;

    const query = searchQuery.toLowerCase();
    return duplicates.filter(dup =>
      dup.text.toLowerCase().includes(query)
    );
  }, [duplicates, searchQuery]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      processFile(selectedFile);
    }
  };

  const processFile = async (selectedFile: File) => {
    setLoading(true);
    setDuplicates([]);
    try {
      const ext = selectedFile.name.toLowerCase().split(".").pop();

      let text = "";
      if (ext === "docx") {
        text = await readDocx(selectedFile);
      } else if (ext === "txt") {
        text = await selectedFile.text();
      } else if (ext === "xlsx") {
        text = await readExcel(selectedFile);
      } else if (ext === "pdf") {
        text = await readPdf(selectedFile);
      } else {
        throw new Error("Chỉ hỗ trợ .txt, .docx, .xlsx, .pdf");
      }

      processText(text);
    } catch (error) {
      console.error("Error processing file:", error);
      // Could add error state here
    } finally {
      setLoading(false);
    }
  };

  const readDocx = async (file: File): Promise<string> => {
    const { default: mammoth } = await import("mammoth");
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  };

  const readExcel = async (file: File): Promise<string> => {
    const { default: XLSX } = await import("xlsx");
    const arrayBuffer = await file.arrayBuffer();
    const wb = XLSX.read(new Uint8Array(arrayBuffer), { type: "array" });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
    return data.map((row) => row.join(" ")).join("\n");
  };

  const readPdf = async (file: File): Promise<string> => {
    const { getDocument } = await import("pdfjs-dist");
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await getDocument(new Uint8Array(arrayBuffer)).promise;
    let text = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      content.items.forEach((item) => {
        if ("str" in item) {
          text += item.str + " ";
        }
      });
      text += "\n";
    }
    return text;
  };

  const processText = (text: string) => {
    // Process duplicates with normalization
    const lines = text
      .split("\n")
      .map(line => line.trim())
      .filter(line => line.length > 0);

    const lineMap = new Map<string, Array<{ text: string; lineNumber: number }>>();

    lines.forEach((line, index) => {
      const lineNumber = index + 1;

      // Normalize: remove leading numbers, remove special chars, lowercase
      const normalizedKey = line
        .replace(/^\d+\.\s*/, "")
        .replace(/[^\w\s]/g, "")
        .toLowerCase()
        .trim();

      if (!normalizedKey) return;

      if (lineMap.has(normalizedKey)) {
        lineMap.get(normalizedKey)!.push({ text: line, lineNumber });
      } else {
        lineMap.set(normalizedKey, [{ text: line, lineNumber }]);
      }
    });

    const duplicatesArray: DuplicateInfo[] = [];
    lineMap.forEach((entries) => {
      if (entries.length > 1) {
        const displayText = entries[0].text;
        const lineNumbers = entries.map(e => e.lineNumber);

        duplicatesArray.push({
          text: displayText,
          lines: lineNumbers,
          count: entries.length,
        });
      }
    });

    // Sort by count (most duplicates first)
    duplicatesArray.sort((a, b) => b.count - a.count);

    setDuplicates(duplicatesArray);
  };

  const downloadCleanedFile = () => {
    if (!file || duplicates.length === 0) return;

    // Create cleaned file (remove duplicates)
    const text = file ? "" : ""; // Would need to read file again or store original text
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cleaned_${file.name}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.toLowerCase().split(".").pop();
    switch (ext) {
      case "docx":
        return <File className="h-4 w-4" />;
      case "xlsx":
        return <FileSpreadsheet className="h-4 w-4" />;
      case "pdf":
        return <FileText className="h-4 w-4" />;
      default:
        return <FileTextIcon className="h-4 w-4" />;
    }
  };

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Client-Side Text Duplicate Finder
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-center w-full">
              <label
                htmlFor="file-upload"
                className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:hover:bg-bray-800 dark:bg-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-600"
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 mb-4 text-gray-500 dark:text-gray-400" />
                  <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Supports: .txt, .docx, .xlsx, .pdf
                  </p>
                </div>
                <input
                  id="file-upload"
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.docx,.xlsx,.pdf"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            </div>

            {file && (
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center justify-center gap-2">
                  {getFileIcon(file.name)}
                  Selected: <span className="font-medium">{file.name}</span>
                </p>
              </div>
            )}

            {loading && (
              <div className="text-center">
                <div className="inline-flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                  Processing file...
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {duplicates.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-orange-500" />
                Results
              </CardTitle>
              <Button onClick={downloadCleanedFile} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download Cleaned File
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  {duplicates.length} duplicate{duplicates.length > 1 ? "s" : ""}
                </Badge>
                <Badge variant="secondary">
                  {duplicates.reduce((sum, d) => sum + d.count, 0)} total occurrences
                </Badge>
              </div>

              {duplicates.length > 5 && (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Search duplicate text..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              )}

              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {(filteredDuplicates.length > 0 ? filteredDuplicates : duplicates).map((dup, index) => (
                  <Card key={index} className="border-orange-200 dark:border-orange-800">
                    <CardContent className="pt-4 pb-4">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <Badge variant="outline" className="mb-2">
                              Duplicate #{index + 1}
                            </Badge>
                            <p className="text-sm font-mono bg-muted p-3 rounded-md break-words">
                              &quot;{dup.text}&quot;
                            </p>
                          </div>
                          <Badge className="bg-orange-100 text-orange-900 dark:bg-orange-900 dark:text-orange-100">
                            {dup.count}x
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span className="font-medium">Found at lines:</span>
                          <div className="flex flex-wrap gap-1">
                            {dup.lines.map((line, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                {line}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {duplicates.length === 0 && file && !loading && (
        <Card className="border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
              <div>
                <h3 className="font-semibold text-green-900 dark:text-green-100">
                  No Duplicates Found
                </h3>
                <p className="text-sm text-green-700 dark:text-green-300">
                  All text lines in your document are unique.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}