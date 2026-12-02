import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Next.js 16 retiró `next lint`; ESLint se ejecuta directamente con `pnpm lint`.
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // dist/ y .sanity/ los genera la CLI de Sanity al publicar el panel (npx sanity deploy).
  globalIgnores([".next/**", "out/**", "build/**", "dist/**", ".sanity/**", "next-env.d.ts"]),
]);

export default eslintConfig;
