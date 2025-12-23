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

    // Convert text to HTML
    const lines = fullText.split('\n').filter(line => line.trim());
    const htmlContent = lines.map(line => `<p>${line.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`).join('\n');
    
    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Converted PDF</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 40px auto;
            padding: 20px;
        }
        p {
            margin-bottom: 12px;
        }
    </style>
</head>
<body>
${htmlContent}
</body>
</html>`;
    
    // Return HTML as both result (for preview) and downloadUrl (for download)
    const base64 = Buffer.from(fullHtml).toString("base64");
    const dataUri = `data:text/html;base64,${base64}`;
    
    return Response.json({
      success: true,
      result: fullHtml,
      downloadUrl: dataUri,
      newFileName: "converted.html"
    });
  } catch (error) {
    return Response.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to convert PDF to HTML." },
      { status: 500 }
    );
  }
}






