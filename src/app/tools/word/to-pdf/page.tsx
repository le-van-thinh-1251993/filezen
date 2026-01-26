"use client";

import { useState, useEffect } from "react";
import { FileDown } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";

export default function WordToPDFPage() {
    const { t } = useLanguage();
    const [processor, setProcessor] = useState<any>(null);

    useEffect(() => {
        import('@/lib/client-processing/processors/word').then(({ WordToPDFProcessor }) => {
            setProcessor(new WordToPDFProcessor());
        });
    }, []);

    if (!processor) return <div className="p-10 text-center">Loading processor...</div>;

    return (
        <ClientToolLayout
            title={t['tools.word.toPdf.title'] || 'Word to PDF'}
            description={t['tools.word.toPdf.description'] || 'Convert Word documents to PDF format.'}
            processor={processor}
            accept={{
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"]
            }}
            multiple={false}
            submitButtonText={t['tools.word.toPdf.submit'] || 'Convert to PDF'}
            submitButtonIcon={FileDown}
            downloadFilename="converted.pdf"
        >

        </ClientToolLayout>
    );
}
