// Wrapper / deprecation shim for PDF actions.
// Actual server-side implementations live in `src/lib/pdf-actions.ts`.
// Prefer importing server actions from `@/lib/pdf-actions` (used by API routes).

export { splitPdfAction, compressPdfAction, editPdfAction } from "@/lib/pdf-actions";

// NOTE: These are server actions — do not import this module from client-only code.
