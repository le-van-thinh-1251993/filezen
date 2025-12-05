declare module 'zod-form-data' {
  import { ZodTypeAny } from 'zod';
  // minimal shape so imports work during build
  export const zodfd: {
    formData: (schema: Record<string, any>) => ZodTypeAny;
    file: () => any;
    numeric: (schema: any) => any;
  };
}
