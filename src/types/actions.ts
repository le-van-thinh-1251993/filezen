export type ActionState = {
  success: boolean;
  error?: string;
  result?: string; // For text-based results
  downloadUrl?: string; // For file download links
  fileName?: string; // Optional file name for downloads
  message?: string; // Optional success message
  files?: Array<{ name: string; data: string }>; // For multiple file downloads (split operations)
};