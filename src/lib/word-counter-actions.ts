"use server";

import { ActionState } from "@/types/actions";
import mammoth from "mammoth";
import * as XLSX from "xlsx";

/**
 * Word Counter - Count words, characters, sentences, paragraphs, and lines
 * Supports text input or file upload (txt, docx, xlsx, pdf)
 */
export async function wordCounterAction(
  prevState: any,
  formData: FormData
): Promise<ActionState & { text?: string }> {
  try {
    let textToCount = "";
    
    // Check if file is uploaded
    const file = formData.get("files") as File | null;
    
    if (file) {
      // Extract text from file based on type
      const arrayBuffer = await file.arrayBuffer();
      
      if (file.name.endsWith(".txt")) {
        textToCount = new TextDecoder().decode(arrayBuffer);
      } else if (file.name.endsWith(".docx")) {
        const result = await mammoth.extractRawText({ buffer: Buffer.from(arrayBuffer) });
        textToCount = result.value;
      } else if (file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) {
        const workbook = XLSX.read(arrayBuffer, { type: "buffer" });
        const sheets = workbook.SheetNames.map(name => {
          const sheet = workbook.Sheets[name];
          const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
          return data.map(row => row.join(" ")).join("\n");
        });
        textToCount = sheets.join("\n\n");
      } else if (file.name.endsWith(".pdf")) {
        // Use pdf2json for text extraction
        try {
          const pdf2json = (await import("pdf2json")).default;
          const pdfParser = new pdf2json();
          
          textToCount = await new Promise((resolve, reject) => {
            pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
              const text = pdfData.Pages?.map((page: any) => 
                page.Texts?.map((t: any) => 
                  decodeURIComponent(t.R?.[0]?.T || "")
                ).join(" ") || ""
              ).join("\n") || "";
              resolve(text);
            });
            
            pdfParser.on("pdfParser_dataError", (err: any) => {
              console.error("PDF parse error:", err);
              reject(err);
            });
            
            try {
              pdfParser.parseBuffer(Buffer.from(arrayBuffer));
            } catch (parseErr) {
              console.error("PDF parseBuffer error:", parseErr);
              reject(parseErr);
            }
          });
        } catch (pdfError) {
          console.error("PDF processing error:", pdfError);
          return { success: false, error: "Failed to extract text from PDF. File may be scanned image or encrypted." };
        }
      } else {
        return { success: false, error: "Unsupported file type. Please upload .txt, .docx, .xlsx, or .pdf file." };
      }
    }
    
    // If no file, try to get text from textarea
    if (!textToCount || textToCount.trim().length === 0) {
      textToCount = formData.get("text") as string | null || "";
    }
    
    if (!textToCount || textToCount.trim().length === 0) {
      return { success: false, error: "Please upload a file to count." };
    }

    // Count characters
    const totalChars = textToCount.length;
    const charsNoSpaces = textToCount.replace(/\s/g, "").length;
    
    // Count words (split by whitespace, filter empty)
    const words = textToCount.trim().split(/\s+/).filter(w => w.length > 0);
    const wordCount = words.length;
    
    // Count sentences (split by .!?, handle multiple punctuation)
    const sentences = textToCount
      .split(/[.!?]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0);
    const sentenceCount = sentences.length;
    
    // Count paragraphs (split by double line breaks or single \n)
    const paragraphs = textToCount
      .split(/\n\n+/)
      .map(p => p.trim())
      .filter(p => p.length > 0);
    const paragraphCount = paragraphs.length;
    
    // Count lines
    const lines = textToCount.split(/\n/).filter(l => l.trim().length > 0);
    const lineCount = lines.length;
    
    // Calculate averages
    const avgWordLength = wordCount > 0 
      ? (charsNoSpaces / wordCount).toFixed(1) 
      : "0";
    const avgWordsPerSentence = sentenceCount > 0 
      ? (wordCount / sentenceCount).toFixed(1) 
      : "0";
    
    // Reading time (average 200 words per minute)
    const readingTimeMinutes = Math.ceil(wordCount / 200);
    const readingTime = readingTimeMinutes === 1 
      ? "1 minute" 
      : `${readingTimeMinutes} minutes`;
    
    // Speaking time (average 130 words per minute)
    const speakingTimeMinutes = Math.ceil(wordCount / 130);
    const speakingTime = speakingTimeMinutes === 1 
      ? "1 minute" 
      : `${speakingTimeMinutes} minutes`;

    const stats = `📊 Text Statistics

📝 Basic Counts:
   • Words: ${wordCount.toLocaleString()}
   • Characters (with spaces): ${totalChars.toLocaleString()}
   • Characters (no spaces): ${charsNoSpaces.toLocaleString()}
   • Sentences: ${sentenceCount.toLocaleString()}
   • Paragraphs: ${paragraphCount.toLocaleString()}
   • Lines: ${lineCount.toLocaleString()}

📈 Averages:
   • Average word length: ${avgWordLength} characters
   • Average words per sentence: ${avgWordsPerSentence} words

⏱️ Estimated Time:
   • Reading time: ${readingTime}
   • Speaking time: ${speakingTime}`;

    return {
      success: true,
      text: stats,
    };
  } catch (error) {
    console.error("Word counter error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to count words.",
    };
  }
}
