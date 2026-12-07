import { existsSync } from "node:fs";
import type { NextConfig } from "next";

// The single .env lives at the repo root; Next.js only reads its own folder.
const rootEnv = new URL("../../.env", import.meta.url);
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

const apiUrl = process.env.API_URL ?? "http://localhost:3001";

// The login form starts filled in with the seed admin user, in development and
// on the deployed site, so anyone testing can sign in with one click (D62).
// Values in `env` are written into the browser code at build time, so the web
// build must see SEED_USER_EMAIL and SEED_USER_PASSWORD (set them on the host).
const prefillLogin = {
  PREFILL_LOGIN_EMAIL: process.env.SEED_USER_EMAIL ?? "",
  PREFILL_LOGIN_PASSWORD: process.env.SEED_USER_PASSWORD ?? "",
};

const nextConfig: NextConfig = {
  env: prefillLogin,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The browser only ever talks to this origin; /api/* is forwarded to Express.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
