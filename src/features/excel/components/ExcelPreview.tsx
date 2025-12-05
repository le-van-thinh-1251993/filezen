"use client";

type Props = {
  fileUrl?: string;
};

export default function ExcelPreview({ fileUrl }: Props) {
  if (!fileUrl) return null;

  return (
    <div className="w-full overflow-auto">
      <iframe src={fileUrl} className="w-full h-72 border rounded-md" title="Excel preview" />
    </div>
  );
}
