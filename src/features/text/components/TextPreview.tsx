"use client";

type Props = {
  content?: string;
};

export default function TextPreview({ content }: Props) {
  if (!content) return null;
  return (
    <div className="w-full bg-muted p-4 rounded-md overflow-auto max-h-72">
      <pre className="whitespace-pre-wrap font-mono text-sm">{content}</pre>
    </div>
  );
}
