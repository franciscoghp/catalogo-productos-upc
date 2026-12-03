import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import type { NextConfig } from "next";

/**
 * El .env vive en la raíz del repositorio. De ahí solo se toma la URL de la
 * API: ningún secreto llega al navegador.
 */
function apiUrl(): string {
  const file = resolve(process.cwd(), "../.env");
  const rootEnv = existsSync(file) ? parseEnv(readFileSync(file, "utf8")) : {};
  return (
    process.env.NEXT_PUBLIC_API_URL ??
    rootEnv.NEXT_PUBLIC_API_URL ??
    "http://localhost:3000"
  );
}

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_API_URL: apiUrl() },
  agentRules: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
