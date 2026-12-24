import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      ".worktrees/**",
      ".claude/**",
      "coverage/**",
    ],
  },
  {
    // Log through src/lib/logger.ts.
    files: ["src/**/*.{ts,tsx}"],
    rules: { "no-console": "error" },
  },
  {
    files: [
      "src/lib/logger.ts",
      // Prints its report to the terminal (scripts/cleanup-legacy-seeded-data.ts).
      "src/app/api/admin/db/legacyCleanupService.ts",
      // Socket code is parked until its future is decided.
      "src/lib/socket.ts",
      "src/hooks/useSocketGroupUpdates.ts",
      "src/components/socket-provider.tsx",
    ],
    rules: { "no-console": "off" },
  },
];

export default eslintConfig;
