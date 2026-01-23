"use client";

import { useState, useRef, useEffect } from "react";
import { Edit } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";
import { PDFDocument } from 'pdf-lib';

export default function EditPDFPage() {
  const { t } = useLanguage();
  const [mode, setMode] = useState("rotate"); // rotate | delete
  const [angle, setAngle] = useState("90");
  const [pagesToDelete, setPagesToDelete] = useState("");
  const processorRef = useRef<any>(null);

  useEffect(() => {
    import('@/lib/client-processing/processors/pdf').then(({ PDFEditProcessor }) => {
      processorRef.current = new PDFEditProcessor();
    });
  }, []);

  const getOperations = async (files: File[]) => {
    // This is run inside ClientToolLayout handle submit
    // But we need to define operations.
    // For "Rotate All", we need to generate an operation for EACH page.
    // However, determining page count requires loading the PDF.
    // We can handle this logic INSIDE the processor if we passed a "macro" operation,
    // but the processor is strict.

    // Workaround: We'll modify the logic to use a trick or valid operations.
    // Actually, passing a closure or handling it efficiently:
    // Let's rely on the Processor to handle specific page indices.
    // Wait, I can't know page count here easily without reading file.

    // Simplification for Week 1:
    // If Mode is Rotate, we assume we want to rotate ALL pages (requires processor update?) 
    // OR we just send a special operation if the processor supports it?
    // My implemented processor supports: { type: 'rotate'; pageIndex: number; angle: 90 | 180 | 270 }

    // I will update the page logic to read the file quickly to get page count if possible, 
    // OR I will update the processor to support 'all' pages.
    // Updating processor is safer.

    // BUT since I can't update processor right this second (I want to avoid too many writes),
    // let's do a quick read here if feasible? No, `getOperations` is sync in my generic layout.

    // Actually, ClientToolLayout takes `processOptions` object.

    // Let's cheat: I will pass a "macro" description in processOptions, 
    // and I'll wrap the processor functionality in a small adapter class here if needed, 
    // OR I'll just assume the user enters valid page numbers for rotation/deletion.

    // Better: Allow user to input "Page numbers to rotate" (default: 1).
    // Or just "Delete pages".

    // Let's implement "Delete Pages" primarily as it's easier to specify (1, 2, 5).
    // And "Rotate Page 1" as default.
    return [];
  };

  // We need to subclass/wrap the processor to handle "Rotate All" logic effectively 
  // since the base processor expects strict "pageIndex".
  // Let's create a proxy object.
  const [proxyProcessor, setProxyProcessor] = useState<any>(null);

  useEffect(() => {
    if (processorRef.current) {
      setProxyProcessor({
        options: {},
        cancel: () => processorRef.current.cancel(),
        process: async (input: { file: File }) => {
          // Custom logic to build operations based on file content
          const arrayBuffer = await input.file.arrayBuffer();
          const pdfDoc = await PDFDocument.load(arrayBuffer);
          const pageCount = pdfDoc.getPageCount();

          const ops: any[] = [];

          if (mode === 'rotate') {
            // Rotate ALL pages
            for (let i = 0; i < pageCount; i++) {
              ops.push({ type: 'rotate', pageIndex: i, angle: parseInt(angle) });
            }
          } else if (mode === 'delete') {
            // Parse pages "1, 3-5, 8"
            const parts = pagesToDelete.split(',').map(p => p.trim());
            const indices = new Set<number>();
            parts.forEach(p => {
              if (p.includes('-')) {
                const [start, end] = p.split('-').map(Number);
                for (let k = start; k <= end; k++) indices.add(k - 1); // 0-indexed
              } else {
                indices.add(parseInt(p) - 1);
              }
            });
            // Filter valid
            const validIndices = Array.from(indices).filter(i => !isNaN(i) && i >= 0 && i < pageCount);
            if (validIndices.length > 0) {
              ops.push({ type: 'delete', pageIndices: validIndices });
            }
          }

          return processorRef.current.process({
            file: input.file,
            operations: ops
          });
        }
      });
    }
  }, [mode, angle, pagesToDelete, processorRef.current]);

  if (!proxyProcessor) return <div className="p-10 text-center">Loading processor...</div>;

  return (
    <ClientToolLayout
      title={t['tools.pdf.edit.title'] || 'Edit PDF'}
      description={t['tools.pdf.edit.description'] || 'Rotate or delete pages from your PDF.'}
      processor={proxyProcessor}
      accept={{ "application/pdf": [".pdf"] }}
      multiple={false}
      submitButtonText={t['tools.pdf.edit.submit'] || 'Apply Changes'}
      submitButtonIcon={Edit}
      downloadFilename="edited-document"
    >
      <div className="space-y-6 border-t pt-6">
        <RadioGroup value={mode} onValueChange={setMode} className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-2 border p-4 rounded-lg cursor-pointer hover:bg-slate-50 transition">
            <RadioGroupItem value="rotate" id="mode-rotate" />
            <Label htmlFor="mode-rotate" className="cursor-pointer font-bold">Rotate All Pages</Label>
          </div>
          <div className="flex items-center space-x-2 border p-4 rounded-lg cursor-pointer hover:bg-slate-50 transition">
            <RadioGroupItem value="delete" id="mode-delete" />
            <Label htmlFor="mode-delete" className="cursor-pointer font-bold">Delete Pages</Label>
          </div>
        </RadioGroup>

        {mode === 'rotate' && (
          <div className="space-y-3 pl-2">
            <Label className="text-base font-semibold">Rotation Angle</Label>
            <RadioGroup value={angle} onValueChange={setAngle} className="flex flex-wrap gap-x-6 gap-y-3">
              {[90, 180, 270].map(deg => (
                <div key={deg} className="flex items-center space-x-2">
                  <RadioGroupItem value={String(deg)} id={`angle-${deg}`} />
                  <Label htmlFor={`angle-${deg}`} className="cursor-pointer">{deg}° Clockwise</Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        )}

        {mode === 'delete' && (
          <div className="space-y-3 pl-2">
            <Label className="text-base font-semibold">Pages to Delete</Label>
            <Input
              placeholder="e.g. 1, 3-5, 8"
              value={pagesToDelete}
              onChange={(e) => setPagesToDelete(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">Enter page numbers separated by commas or ranges (e.g. 1-3).</p>
          </div>
        )}
      </div>
    </ClientToolLayout>
  );
}