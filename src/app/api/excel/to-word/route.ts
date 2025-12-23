import * as XLSX from "xlsx";
import { Document, Paragraph, TextRun, Packer } from "docx";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") || formData.get("files");
    
    if (!(file instanceof File)) {
      return Response.json(
        { success: false, error: "No file uploaded." },
        { status: 400 }
      );
    }

    const validTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "text/csv"
    ];
    
    if (!validTypes.includes(file.type)) {
      return Response.json(
        { success: false, error: "Please upload an Excel file (.xlsx, .xls) or CSV." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: "buffer" });
    
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
    
    if (!data || data.length === 0) {
      return Response.json(
        { success: false, error: "No data found in Excel file." },
        { status: 400 }
      );
    }

    // Convert Excel data to Word paragraphs
    const paragraphs = data.map(row => {
      const text = row.map(cell => String(cell || "")).join(" | ");
      return new Paragraph({
        children: [new TextRun(text)],
      });
    });

    const doc = new Document({
      sections: [{
        properties: {},
        children: paragraphs,
      }],
    });

    const buffer = await Packer.toBuffer(doc);
    const base64 = Buffer.from(buffer).toString("base64");
    const dataUri = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${base64}`;
    
    return Response.json({
      success: true,
      downloadUrl: dataUri,
      newFileName: "converted.docx"
    });
  } catch (error) {
    return Response.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to convert Excel to Word." },
      { status: 500 }
    );
  }
}






