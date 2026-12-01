import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // eslint-plugin-react-hooks 7 (pulled in by eslint-config-next 16) adds React Compiler
    // rules. The existing demos and components trip two of them. Keep them visible as
    // warnings until they are refactored in a separate change, so this upgrade stays a
    // dependency bump with no runtime changes.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
    },
  },
  // eslint-config-next ignores these by default; list them so `eslint .` skips them too.
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "playwright-report/**", "test-results/**"]),
]);

export default eslintConfig;
