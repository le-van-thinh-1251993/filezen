import services from '@/services';

// Example usage demonstrating generic typing for postFormData via service
export async function runExample() {
  const fd = new FormData();
  // fd.append('file', someFile);

  // Caller specifies expected return shape using generics
  type ExcelResponse = { success: boolean; downloadUrl?: string };

  const res = await services.excelService.convert<ExcelResponse>(fd);
  if (res.success) {
    return res.downloadUrl;
  }
  return null;
}

export default runExample;
