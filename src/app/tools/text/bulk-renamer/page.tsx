"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState, useRef } from "react";
import { useLanguage } from "@/components/language-context";
import { Download, Upload, FileText } from "lucide-react";
import { toast } from "sonner";
import JSZip from "jszip";

interface RenamedFile {
  original: File;
  newName: string;
  downloadUrl?: string;
}

export default function BulkRenamerPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [renamedFiles, setRenamedFiles] = useState<RenamedFile[]>([]);
  const [renameMode, setRenameMode] = useState<"prefix" | "suffix" | "regex">("prefix");
  const [prefix, setPrefix] = useState("");
  const [suffix, setSuffix] = useState("");
  const [regexPattern, setRegexPattern] = useState("");
  const [regexReplacement, setRegexReplacement] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      setFiles(selectedFiles);
      setRenamedFiles([]);
    }
  };

  const getFileExtension = (filename: string): string => {
    const lastDot = filename.lastIndexOf(".");
    return lastDot > 0 ? filename.substring(lastDot) : "";
  };

  const generateNewName = (file: File): string => {
    const ext = getFileExtension(file.name);
    const nameWithoutExt = file.name.substring(0, file.name.length - ext.length);

    switch (renameMode) {
      case "prefix":
        return prefix ? `${prefix}${file.name}` : file.name;
      
      case "suffix":
        return suffix ? `${nameWithoutExt}${suffix}${ext}` : file.name;
      
      case "regex":
        if (!regexPattern) return file.name;
        try {
          const regex = new RegExp(regexPattern, "g");
          const newName = nameWithoutExt.replace(regex, regexReplacement);
          return `${newName}${ext}`;
        } catch {
          toast.error(t["tools.text.bulkRenamer.messages.invalidRegex"] || "Invalid regex pattern");
          return file.name;
        }
      
      default:
        return file.name;
    }
  };

  const handleRename = () => {
    if (files.length === 0) {
      toast.error(t["tools.text.bulkRenamer.messages.selectFiles"] || "Please select files first");
      return;
    }

    if (renameMode === "prefix" && !prefix.trim()) {
      toast.error(t["tools.text.bulkRenamer.messages.enterPrefix"] || "Please enter a prefix");
      return;
    }

    if (renameMode === "suffix" && !suffix.trim()) {
      toast.error(t["tools.text.bulkRenamer.messages.enterSuffix"] || "Please enter a suffix");
      return;
    }

    if (renameMode === "regex" && !regexPattern.trim()) {
      toast.error(t["tools.text.bulkRenamer.messages.enterRegex"] || "Please enter a regex pattern");
      return;
    }

    setIsProcessing(true);

    try {
      const renamed: RenamedFile[] = files.map((file) => ({
        original: file,
        newName: generateNewName(file),
      }));

      setRenamedFiles(renamed);
      const message = (t["tools.text.bulkRenamer.messages.renamed"] || "Renamed {count} file(s)").replace("{count}", renamed.length.toString());
      toast.success(message);
    } catch (error: any) {
      toast.error(error.message || (t["tools.text.bulkRenamer.messages.failed"] || "Failed to rename files"));
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadFile = async (renamedFile: RenamedFile) => {
    try {
      const url = URL.createObjectURL(renamedFile.original);
      const a = document.createElement("a");
      a.href = url;
      a.download = renamedFile.newName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      toast.error(t["tools.text.bulkRenamer.messages.downloadFailed"] || "Failed to download file");
    }
  };

  const downloadAll = async () => {
    if (renamedFiles.length === 0) return;

    try {
      setIsProcessing(true);
      const zip = new JSZip();

      for (const renamedFile of renamedFiles) {
        zip.file(renamedFile.newName, renamedFile.original);
      }

      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "renamed-files.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(t["tools.text.bulkRenamer.messages.zipSuccess"] || "All files downloaded as ZIP");
    } catch {
      toast.error(t["tools.text.bulkRenamer.messages.zipFailed"] || "Failed to create ZIP file");
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFiles([]);
    setRenamedFiles([]);
    setPrefix("");
    setSuffix("");
    setRegexPattern("");
    setRegexReplacement("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            {t["tools.text.bulkRenamer.title"] || "Bulk File Renamer"}
          </h1>
          <p className="text-muted-foreground">
            {t["tools.text.bulkRenamer.description"] ||
              "Rename multiple files at once with prefix, suffix, or regex patterns"}
          </p>
        </div>

        <Card>
          <CardContent className="pt-6 space-y-6">
            {/* File Upload */}
            <div className="space-y-2">
              <Label>{t["tools.text.bulkRenamer.labels.selectFiles"] || "Select Files"}</Label>
              <div className="flex items-center gap-4">
                <Input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="cursor-pointer"
                />
                {files.length > 0 && (
                  <Button variant="outline" onClick={reset} size="sm">
                    {t["tools.text.bulkRenamer.buttons.clear"] || "Clear"}
                  </Button>
                )}
              </div>
              {files.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  {files.length} {t["ui.file"] || "file"}(s) {t["ui.selected"] || "selected"}
                </p>
              )}
            </div>

            {/* Rename Mode Selection */}
            <div className="space-y-2">
              <Label>{t["tools.text.bulkRenamer.labels.renameMode"] || "Rename Mode"}</Label>
              <RadioGroup
                value={renameMode}
                onValueChange={(value) => setRenameMode(value as any)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="prefix" id="prefix" />
                  <Label htmlFor="prefix" className="font-normal cursor-pointer">
                    {t["tools.text.bulkRenamer.modes.prefix"] || "Add Prefix"}
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="suffix" id="suffix" />
                  <Label htmlFor="suffix" className="font-normal cursor-pointer">
                    {t["tools.text.bulkRenamer.modes.suffix"] || "Add Suffix"}
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="regex" id="regex" />
                  <Label htmlFor="regex" className="font-normal cursor-pointer">
                    {t["tools.text.bulkRenamer.modes.regex"] || "Regex Replace"}
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Options based on mode */}
            {renameMode === "prefix" && (
              <div className="space-y-2">
                <Label htmlFor="prefix-input">{t["tools.text.bulkRenamer.labels.prefix"] || "Prefix"}</Label>
                <Input
                  id="prefix-input"
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value)}
                  placeholder={t["tools.text.bulkRenamer.placeholders.prefix"] || "e.g., 'IMG_' or '2024-'"}
                />
                <p className="text-xs text-muted-foreground">
                  {t["tools.text.bulkRenamer.hints.prefix"] || "This will be added before the filename"}
                </p>
              </div>
            )}

            {renameMode === "suffix" && (
              <div className="space-y-2">
                <Label htmlFor="suffix-input">{t["tools.text.bulkRenamer.labels.suffix"] || "Suffix"}</Label>
                <Input
                  id="suffix-input"
                  value={suffix}
                  onChange={(e) => setSuffix(e.target.value)}
                  placeholder={t["tools.text.bulkRenamer.placeholders.suffix"] || "e.g., '_copy' or '-backup'"}
                />
                <p className="text-xs text-muted-foreground">
                  {t["tools.text.bulkRenamer.hints.suffix"] || "This will be added before the file extension"}
                </p>
              </div>
            )}

            {renameMode === "regex" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="regex-pattern">{t["tools.text.bulkRenamer.labels.regexPattern"] || "Regex Pattern"}</Label>
                  <Input
                    id="regex-pattern"
                    value={regexPattern}
                    onChange={(e) => setRegexPattern(e.target.value)}
                    placeholder={t["tools.text.bulkRenamer.placeholders.regexPattern"] || "e.g., '\\d+' or 'IMG_\\d+'"}
                  />
                  <p className="text-xs text-muted-foreground">
                    {t["tools.text.bulkRenamer.hints.regexPattern"] || "Regular expression to match text in filename (without extension)"}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="regex-replacement">{t["tools.text.bulkRenamer.labels.regexReplacement"] || "Replacement"}</Label>
                  <Input
                    id="regex-replacement"
                    value={regexReplacement}
                    onChange={(e) => setRegexReplacement(e.target.value)}
                    placeholder={t["tools.text.bulkRenamer.placeholders.regexReplacement"] || "e.g., 'NEW' or '' (empty to remove)"}
                  />
                  <p className="text-xs text-muted-foreground">
                    {t["tools.text.bulkRenamer.hints.regexReplacement"] || "Text to replace matched pattern with"}
                  </p>
                </div>
              </div>
            )}

            {/* Preview */}
            {files.length > 0 && (prefix || suffix || regexPattern) && (
              <div className="space-y-2">
                <Label>{t["tools.text.bulkRenamer.labels.preview"] || "Preview"}</Label>
                <div className="border rounded-md p-3 max-h-48 overflow-y-auto space-y-1">
                  {files.slice(0, 10).map((file, idx) => (
                    <div key={idx} className="text-sm flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground line-through">
                        {file.name}
                      </span>
                      <span>→</span>
                      <span className="font-medium">{generateNewName(file)}</span>
                    </div>
                  ))}
                  {files.length > 10 && (
                    <p className="text-xs text-muted-foreground pt-2">
                      {(t["tools.text.bulkRenamer.messages.moreFiles"] || "... and {count} more files").replace("{count}", (files.length - 10).toString())}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button
                onClick={handleRename}
                disabled={isProcessing || files.length === 0}
                className="flex-1"
              >
                <Upload className="mr-2 h-4 w-4" />
                {t["tools.text.bulkRenamer.buttons.rename"] || "Rename Files"}
              </Button>
              {renamedFiles.length > 0 && (
                <Button
                  onClick={downloadAll}
                  disabled={isProcessing}
                  variant="outline"
                >
                  <Download className="mr-2 h-4 w-4" />
                  {t["tools.text.bulkRenamer.buttons.downloadAll"] || "Download All (ZIP)"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {renamedFiles.length > 0 && (
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">
                    {t["tools.text.bulkRenamer.results.title"] || "Renamed Files"} ({renamedFiles.length})
                  </h3>
                </div>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {renamedFiles.map((renamedFile, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 border rounded-md hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-muted-foreground line-through truncate">
                              {renamedFile.original.name}
                            </p>
                            <p className="text-sm font-medium truncate">
                              {renamedFile.newName}
                            </p>
                          </div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadFile(renamedFile)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}


