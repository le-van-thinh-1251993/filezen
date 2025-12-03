"use client";

import { useActionState } from "react"; // Nhớ dùng useActionState
import { useFormStatus } from "react-dom";
import { splitPdf } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { FileUploader } from "@/components/file-uploader";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, Loader2, Scissors } from "lucide-react";

const initialState = { success: false, error: null as string | null, downloadUrl: null as string | null };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</> : <><Scissors className="mr-2 h-4 w-4" /> Split PDF</>}
    </Button>
  );
}

export default function SplitPdfPage() {
  const [state, formAction] = useActionState(splitPdf, initialState);
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (state.success === false && state.error) toast.error(state.error);
    if (state.success) toast.success("PDF Split Successfully!");
  }, [state]);

  return (
    <Card className="max-w-2xl mx-auto mt-10">
      <CardHeader>
        <CardTitle>Split PDF</CardTitle>
        <CardDescription>Extract pages from your PDF (e.g., type "1-5" or "1,3,5").</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-6">
          <FileUploader name="file" onFilesAccepted={(files) => setFile(files[0])} multiple={false} accept={{ "application/pdf": [".pdf"] }} />
          
          {file && (
            <div className="space-y-2">
                <Label>Page Range</Label>
                <Input name="range" placeholder="e.g. 1-5, 8, 11-13" required />
                <SubmitButton />
            </div>
          )}
        </form>

        {state.success && state.downloadUrl && (
          <div className="mt-6 text-center">
            <Button asChild variant="secondary"><a href={state.downloadUrl} download><Download className="mr-2 h-4 w-4" /> Download Split PDF</a></Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}