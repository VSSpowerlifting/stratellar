import type { NextConfig } from "next";
import { site } from "./lib/site";

// Events and /saved stay available on the original origin for browser-local lists.
const migratedPages = [
  "/",
  "/about",
  "/advisory",
  "/contact",
  "/intelligence",
  "/actors",
  "/actors/:code",
  "/capital",
  "/capital/:id",
  "/compare",
  "/controls",
  "/controls/:id",
  "/coverage",
  "/data",
  "/explore",
  "/framing",
  "/interplay",
  "/markets",
  "/materials",
  "/materials/:slug",
  "/methodology",
  "/organizations",
  "/organizations/:id",
  "/portfolios",
  "/programmes",
  "/programmes/:id",
  "/projects",
  "/projects/:id",
  "/research",
  "/research/antimony-supply-resilience",
  "/research/china-export-control-suspension-extension",
  "/research/escondida-copper",
  "/research/hemerdon-financing",
  "/research/tungsten-supply-security",
  "/response",
  "/search",
  "/sources",
  "/sources/:id",
  "/timeline",
  "/watchlist",
];

const legacyHost = new URL(site.legacyUrl).hostname.replaceAll(".", "\\.");

/**
 * The public data API (/api/v1 and /api/export) is readable from any origin,
 * including its 404 responses, so browser clients can tell "no such record"
 * from a network failure. No credentials are involved; nothing here is
 * private. A plain GET needs no preflight, and browsers revalidate cached
 * responses with If-None-Match on their own; ETag is exposed so scripts can
 * read it. The methods and headers below answer a preflight where the host
 * passes these headers through to OPTIONS (Vercel answers OPTIONS itself
 * with 204; a local `next start` returns 405 for prerendered routes).
 */
const apiCorsHeaders = [
  { key: "Access-Control-Allow-Origin", value: "*" },
  { key: "Access-Control-Allow-Methods", value: "GET, HEAD, OPTIONS" },
  { key: "Access-Control-Allow-Headers", value: "If-None-Match, If-Modified-Since" },
  { key: "Access-Control-Expose-Headers", value: "ETag, Content-Disposition" },
  { key: "Access-Control-Max-Age", value: "86400" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/api/:path*", headers: apiCorsHeaders }];
  },
  async redirects() {
    return migratedPages.map((source) => ({
      source,
      destination: `${site.url}${source}`,
      has: [{ type: "host" as const, value: legacyHost }],
      permanent: true,
    }));
  },
};

export default nextConfig;
