import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import unicorn from "eslint-plugin-unicorn";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    ...unicorn.configs.recommended,
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx}"],
    rules: {
      ...unicorn.configs.recommended.rules,
      // React components use PascalCase; Next.js conventions use kebab-case.
      "unicorn/filename-case": [
        "error",
        { cases: { pascalCase: true, camelCase: true, kebabCase: true } },
      ],
      // null is part of React's rendering and ref APIs.
      "unicorn/no-null": "off",
      "unicorn/prevent-abbreviations": [
        "error",
        { replacements: { props: false, ref: false } },
      ],
    },
  },
  // Keep formatting in Prettier; disable conflicting ESLint rules.
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
