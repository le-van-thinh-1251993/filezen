"use server";

import { ActionState } from "@/types/actions";
import mammoth from "mammoth";

/**
 * Convert Word (DOCX) to HTML
 */
export async function wordToHtmlAction(
  prevState: any,
  formData: FormData
): Promise<ActionState & { text?: string }> {
  try {
    const file = formData.get("files") as File | null;
    
    if (!file) {
      return { success: false, error: "No file uploaded." };
    }

    if (file.type !== "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      return { success: false, error: "Please upload a Word document (.docx)." };
    }

    // Read Word file
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // Convert to HTML using mammoth
    const result = await mammoth.convertToHtml({ buffer });
    
    if (!result.value) {
      return { success: false, error: "Failed to extract HTML from Word document." };
    }

    // Wrap in proper HTML structure
    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${file.name.replace(/\.docx$/i, "")}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 40px auto;
            padding: 20px;
            color: #333;
        }
        h1, h2, h3, h4, h5, h6 {
            margin-top: 24px;
            margin-bottom: 16px;
            font-weight: 600;
        }
        p {
            margin-bottom: 12px;
        }
        img {
            max-width: 100%;
            height: auto;
        }
        table {
            border-collapse: collapse;
            width: 100%;
            margin: 20px 0;
        }
        table, th, td {
            border: 1px solid #ddd;
        }
        th, td {
            padding: 12px;
            text-align: left;
        }
        th {
            background-color: #f4f4f4;
        }
    </style>
</head>
<body>
${result.value}
</body>
</html>`;

    return {
      success: true,
      text: fullHtml,
    };
  } catch (error) {
    console.error("Word to HTML conversion error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to convert Word to HTML.",
    };
  }
}
