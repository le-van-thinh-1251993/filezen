// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function POST(_request: Request) {
  try {
    return Response.json(
      { 
        success: false, 
        error: "Image to Excel conversion is not yet fully implemented. Please convert images to PDF first, then use PDF to Excel converter." 
      },
      { status: 501 }
    );
  } catch (error) {
    return Response.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to convert images to Excel." },
      { status: 500 }
    );
  }
}
