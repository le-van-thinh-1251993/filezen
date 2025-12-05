Migration checklist for frontend/backend separation and feature reorg

Goals
- Keep server-only libraries on the server (sharp, pdf-lib, mammoth, xlsx, docx).
- Group frontend code by feature for discoverability and maintainability.
- Provide clear migration steps for other contributors.

Checklist
1. Identify server-only usage and move to `src/lib/*-actions.ts` (done).
2. Expose server actions through API routes under `src/app/api/<feature>/<action>/route.ts` (done).
3. Replace direct imports of server actions in client pages with `actionEndpoint` or `src/services/*` wrappers (done for main tools).
4. Add shared Zod schemas for request/response shapes in `src/lib/shared-schemas.ts` (added).
5. Move reusable UI primitives into `src/components/ui` (done for file-uploader and others).
6. Create `src/features/<feature>/index.ts` barrels to standardize feature surface (created placeholders).
7. Add PR checklist and CI to enforce no server-only libs in client bundles.
8. Run `npm run build` and fix any remaining server-only imports in client code.

Notes
- Temp files are written to `temp/` and exposed via `/api/download/[file]`. Consider lifecycle/cleanup strategy.
- Native modules (sharp) require proper deployment steps on your target platform.
