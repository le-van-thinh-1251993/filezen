"use server";

import { ActionState } from "@/types/actions";
import { Document, Packer, Paragraph } from "docx";
import mammoth from "mammoth";

/**
 * Merge multiple Word documents into one
 */
export async function mergeWordAction(
  prevState: any,
  formData: FormData
): Promise<ActionState> {
  try {
    const files = formData.getAll("files") as File[];
    
    if (!files || files.length < 2) {
      return { success: false, error: "Please upload at least 2 Word documents to merge." };
    }

    const validType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    const invalidFiles = files.filter(f => f.type !== validType);
    
    if (invalidFiles.length > 0) {
      return { 
        success: false, 
        error: `Invalid file type(s): ${invalidFiles.map(f => f.name).join(", ")}. Only .docx files are supported.` 
      };
    }

    // Extract text from each Word file and combine
    const allParagraphs: Paragraph[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      // Extract text using mammoth
      const result = await mammoth.extractRawText({ buffer });
      const text = result.value;
      
      // Add separator between documents (except first)
      if (i > 0) {
        allParagraphs.push(
          new Paragraph({
            text: "",
            spacing: { before: 400, after: 200 },
          })
        );
        allParagraphs.push(
          new Paragraph({
            text: `--- Document ${i + 1}: ${file.name} ---`,
            spacing: { after: 200 },
          })
        );
      }
      
      // Split into paragraphs and add
      const lines = text.split(/\n+/);
      for (const line of lines) {
        if (line.trim()) {
          allParagraphs.push(
            new Paragraph({
              text: line.trim(),
              spacing: { after: 100 },
            })
          );
        }
      }
    }

    // Create new merged document
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: allParagraphs,
        },
      ],
    });

    // Generate Word file
    const buffer = await Packer.toBuffer(doc);
    
    // Convert to base64 data URI
    const base64 = buffer.toString("base64");
    const dataUri = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${base64}`;

    return {
      success: true,
      downloadUrl: dataUri,
      fileName: `merged_${files.length}_documents.docx`,
    };
  } catch (error) {
    console.error("Merge Word error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to merge Word documents.",
    };
  }
}
