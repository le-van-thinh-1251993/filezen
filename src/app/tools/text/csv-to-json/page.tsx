"use client";

import { ToolLayout } from "@/components/tool-layout";

export default function CsvToJsonPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">CSV to JSON Converter</h1>
        <p className="text-muted-foreground mb-6">
          Convert CSV files to JSON format with automatic header detection
        </p>

        <ToolLayout
          title="Upload CSV File"
          description="Select a CSV file to convert to JSON"
          accept={{ "text/csv": [".csv"] }}
          actionEndpoint="/api/text/csv-to-json"
          submitButtonText="Convert to JSON"
        />
      </div>
    </div>
  );
}
