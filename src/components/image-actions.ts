// Wrapper / deprecation shim for Image actions.
// Actual server-side implementations live in `src/lib/image-actions.ts`.
// Prefer importing server actions from `@/lib/image-actions` (used by API routes).

export { resizeImage, compressImage, convertImage, editImage } from "@/lib/image-actions";

// NOTE: These are server actions — do not import this module from client-only code.