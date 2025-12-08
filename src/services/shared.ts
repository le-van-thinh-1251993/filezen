/**
 * Deprecated shim: re-export the shared helper from `@/lib/shared`.
 * The canonical implementation now lives in `src/lib/shared.ts`.
 */
/**
 * DEPRECATED shim. Do not import from `src/services/shared.ts` anymore.
 * Use `import { postFormData } from '@/lib/shared'` instead.
 *
 * This file remains temporarily to avoid breaking legacy imports.
 * It will be deleted in a follow-up cleanup once all imports are updated.
 */

// Intentionally export nothing to discourage further usage.
export {};
