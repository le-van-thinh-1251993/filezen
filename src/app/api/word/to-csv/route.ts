import mammoth from "mammoth";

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

    // Convert text to CSV (one line per row)
    const lines = text.split('\n').filter(line => line.trim());
    const csvContent = lines.map(line => `"${line.trim().replace(/"/g, '""')}"`).join('\n');
    
    const base64 = Buffer.from(csvContent).toString("base64");
    const dataUri = `data:text/csv;base64,${base64}`;
    
    return Response.json({
      success: true,
      downloadUrl: dataUri,
      newFileName: "converted.csv"
    });
  } catch (error) {
    return Response.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to convert Word to CSV." },
      { status: 500 }
    );
  }
}






