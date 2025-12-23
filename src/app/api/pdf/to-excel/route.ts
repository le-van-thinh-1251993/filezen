import * as XLSX from "xlsx";

async function extractTextFromPdf(pdfBuffer: Buffer): Promise<string[]> {
  const PDFParser = (await import("pdf2json")).default;
  
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser();
    
    pdfParser.on("pdfParser_dataError", (errData: any) => {
      reject(new Error(errData.parserError));
    });
    
    pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
      try {
        const pages: string[] = [];
        
        if (pdfData.Pages && Array.isArray(pdfData.Pages)) {
          for (const page of pdfData.Pages) {
            let pageText = "";
            
            if (page.Texts && Array.isArray(page.Texts)) {
              for (const text of page.Texts) {
                if (text.R && Array.isArray(text.R)) {
                  for (const run of text.R) {
                    if (run.T) {
                      pageText += decodeURIComponent(run.T) + " ";
                    }
                  }
                }
              }
            }
            
            pages.push(pageText.trim());
          }
        }
        
        resolve(pages);
      } catch (err) {
        reject(err);
      }
    });
    
    pdfParser.parseBuffer(pdfBuffer);
  });
}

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

    if (file.type !== "application/pdf") {
      return Response.json(
        { success: false, error: "Please upload a PDF file." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const pdfBuffer = Buffer.from(arrayBuffer);
    
    const pageTexts = await extractTextFromPdf(pdfBuffer);
    const fullText = pageTexts.join('\n');
    
    if (!fullText.trim()) {
      return Response.json(
        { success: false, error: "Could not extract text from PDF." },
        { status: 400 }
      );
    }

    // Convert text to Excel (one line per row)
    const lines = fullText.split('\n').filter(line => line.trim());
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
      { success: false, error: error instanceof Error ? error.message : "Failed to convert PDF to Excel." },
      { status: 500 }
    );
  }
}






