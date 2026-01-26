"use client";

import { useState, useEffect } from "react";
import { FileSpreadsheet } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";

export default function CSVToExcelPage() {
    const { t } = useLanguage();
    const [processor, setProcessor] = useState<any>(null);

    useEffect(() => {
        import('@/lib/client-processing/processors/excel').then(({ CSVToExcelProcessor }) => {
            setProcessor(new CSVToExcelProcessor());
        });
    }, []);

    if (!processor) return <div className="p-10 text-center">Loading processor...</div>;

    return (
        <ClientToolLayout
            title={t['tools.excel.csvToExcel.title'] || 'CSV to Excel'}
            description={t['tools.excel.csvToExcel.description'] || 'Convert CSV files to Excel spreadsheet format (.xlsx).'}
            processor={processor}
            accept={{
                "text/csv": [".csv"],
                "text/plain": [".txt"]
            }}
            multiple={false}
            submitButtonText={t['tools.excel.csvToExcel.submit'] || 'Convert to Excel'}
            submitButtonIcon={FileSpreadsheet}
            downloadFilename="converted.xlsx"
        />
    );
}
