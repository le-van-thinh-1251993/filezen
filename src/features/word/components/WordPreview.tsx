"use client";

type Props = {
  text?: string;
};

export default function WordPreview({ text }: Props) {
  if (!text) return null;

  return (
    <div className="w-full bg-muted p-4 rounded-md overflow-auto max-h-72">
      <pre className="whitespace-pre-wrap font-mono text-sm">{text}</pre>
    </div>
  );
}
