"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { compressPdf } from "@/lib/actions"; // Hàm action mới tạo
import { Button } from "@/components/ui/button";
import { FileUploader } from "@/components/file-uploader";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, FileDown, Loader2 } from "lucide-react";

const initialState = { success: false, error: null as string | null, downloadUrl: null as string | null };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Compressing...</> : <><FileDown className="mr-2 h-4 w-4" /> Compress PDF</>}
    </Button>
  );
}

export default function CompressPdfPage() {
  const [state, formAction] = useActionState(compressPdf, initialState);
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (state.success === false && state.error) toast.error(state.error);
    if (state.success) toast.success("PDF Compressed!");
  }, [state]);

  return (
    <Card className="max-w-2xl mx-auto mt-10">
      <CardHeader>
        <CardTitle>Compress PDF</CardTitle>
        <CardDescription>Optimize your PDF file size.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-6">
          <FileUploader name="file" onFilesAccepted={(files) => setFile(files[0])} multiple={false} accept={{ "application/pdf": [".pdf"] }} />
          {file && <SubmitButton />}
        </form>

        {state.success && state.downloadUrl && (
          <div className="mt-6 text-center">
            <Button asChild variant="secondary"><a href={state.downloadUrl} download><Download className="mr-2 h-4 w-4" /> Download Compressed PDF</a></Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}