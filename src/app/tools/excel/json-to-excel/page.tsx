"use client";

import { useState, useEffect } from "react";
import { FileSpreadsheet } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";

export default function JSONToExcelPage() {
    const { t } = useLanguage();
    const [processor, setProcessor] = useState<any>(null);

    useEffect(() => {
        import('@/lib/client-processing/processors/excel').then(({ JSONToExcelProcessor }) => {
            setProcessor(new JSONToExcelProcessor());
        });
    }, []);

    if (!processor) return <div className="p-10 text-center">Loading processor...</div>;

    return (
        <ClientToolLayout
            title={t['tools.excel.jsonToExcel.title'] || 'JSON to Excel'}
            description={t['tools.excel.jsonToExcel.description'] || 'Convert JSON files to Excel spreadsheet format (.xlsx).'}
            processor={processor}
            accept={{
                "application/json": [".json"]
            }}
            multiple={false}
            submitButtonText={t['tools.excel.jsonToExcel.submit'] || 'Convert to Excel'}
            submitButtonIcon={FileSpreadsheet}
            downloadFilename="converted.xlsx"
        />
    );
}
