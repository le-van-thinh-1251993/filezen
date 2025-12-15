export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    // For now, return a simple HTML with image tags
    const files = formData.getAll("files") as File[];
    
    if (!files || files.length === 0) {
      return Response.json(
        { success: false, error: "No images uploaded." },
        { status: 400 }
      );
    }

    // Convert images to base64 and create HTML
    const imageTags = await Promise.all(
      files.map(async (file) => {
        const arrayBuffer = await file.arrayBuffer();
        const base64 = Buffer.from(arrayBuffer).toString("base64");
        const mimeType = file.type || "image/jpeg";
        return `<img src="data:${mimeType};base64,${base64}" alt="${file.name}" style="max-width: 100%; margin: 10px 0;" />`;
      })
    );

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Converted Images</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 1200px;
            margin: 40px auto;
            padding: 20px;
        }
        img {
            display: block;
            margin: 20px auto;
        }
    </style>
</head>
<body>
    <h1>Converted Images</h1>
    ${imageTags.join('\n')}
</body>
</html>`;

    // Convert to base64 data URI for download
    const base64 = Buffer.from(htmlContent).toString("base64");
    const dataUri = `data:text/html;base64,${base64}`;

    return Response.json({
      success: true,
      result: htmlContent,
      downloadUrl: dataUri,
      fileName: `images_${files.length}_pages.html`,
      newFileName: `images_${files.length}_pages.html`
    });
  } catch (error) {
    return Response.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to convert images to HTML." },
      { status: 500 }
    );
  }
}
