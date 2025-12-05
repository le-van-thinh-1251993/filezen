export type ActionState = {
  success: boolean;
  error?: string;
  result?: string; // For text-based results
  downloadUrl?: string; // For file download links
  fileName?: string; // Optional file name for downloads
};