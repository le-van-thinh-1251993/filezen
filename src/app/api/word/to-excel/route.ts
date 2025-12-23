import mammoth from "mammoth";
import * as XLSX from "xlsx";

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

    if (file.type !== "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      return Response.json(
        { success: false, error: "Please upload a Word document (.docx)." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // Extract text from Word
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value;
    
    if (!text.trim()) {
      return Response.json(
        { success: false, error: "Could not extract text from Word document." },
        { status: 400 }
      );
    }

    // Convert text to Excel (one line per row)
    const lines = text.split('\n').filter(line => line.trim());
    const data = lines.map(line => [line.trim()]);
    
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    
    const excelBuffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
    const base64 = Buffer.from(excelBuffer).toString("base64");
    const dataUri = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64}`;
    
    return Response.json({
      success: true,
      downloadUrl: dataUri,
      newFileName: "converted.xlsx"
    });
  } catch (error) {
    return Response.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to convert Word to Excel." },
      { status: 500 }
    );
  }
}






