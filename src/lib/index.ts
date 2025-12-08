// Barrel exports for lib utilities and shared logic
export * from './utils';
export * from './config';
export * from './routes-validation';
export * from './server-utils';
export * from './translations';
export * from './tools-data';
export * from './schemas';
// `shared-schemas` defines a Zod schema and a TypeScript type named `ToolActionResponse`.
// `types.ts` also defines an interface with the same name which causes duplicate
// export errors when using `export *` from both files. Re-export the shared
// schema symbols explicitly and rename the inferred type to avoid the conflict.
export { ToolActionResponseSchema, MergePdfSchema, ImageResizeSchema } from './shared-schemas';
export type { ToolActionResponse as ToolActionResponseSchemaType } from './shared-schemas';
export * from './types';
