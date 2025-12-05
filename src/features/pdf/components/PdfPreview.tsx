"use client";

type Props = {
  fileUrl?: string;
};

export default function PdfPreview({ fileUrl }: Props) {
  if (!fileUrl) return null;

  return (
    <div className="w-full">
      <embed src={fileUrl} type="application/pdf" className="w-full h-96 rounded-md" />
    </div>
  );
}
