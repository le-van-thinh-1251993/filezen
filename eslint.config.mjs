import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Project custom rule overrides
  {
    rules: {
      // Many files use `any` in server-side handlers and helpers — allow it for now
      "@typescript-eslint/no-explicit-any": "off",
      // Allow `Function` type where authors used it; prefer specific types later
      "@typescript-eslint/ban-types": "off",
      // Some React patterns trigger setState-in-effect lint rule; relax to avoid CI failures
      "react-hooks/set-state-in-effect": "off",
      // Keep exhaustive-deps as a warning to avoid noisy CI failures
      "react-hooks/exhaustive-deps": "warn",
      // Allow implicit any for module boundaries if present
      "@typescript-eslint/explicit-module-boundary-types": "off",
      // Allow img element with warning instead of error
      "@next/next/no-img-element": "off",
      // Add other custom rules below
    },
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
  },
  {
    // Override rules for specific file patterns
    files: ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx"],
    rules: {
      // You can add file-specific overrides here
    },
  },
  {
    // Configuration for test files
    files: ["**/*.test.ts", "**/*.test.tsx", "**/*.spec.ts", "**/*.spec.tsx"],
    rules: {
      "@next/next/no-img-element": "off", // Disable for test files
      "react-hooks/exhaustive-deps": "off", // Disable for test files
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Add your own ignores below:
    "node_modules/**",
    "dist/**",
    "public/**",
    "*.config.js",
    "*.config.ts",
  ]),
]);

export default eslintConfig;