/**
 * npm run distribution:check — the public-surface gate (lib/public-surface.ts).
 *
 * Calls every app/api route handler for every static param set, as
 * scripts/public-response-baseline.ts does, then checks each body against the reviewed allowlist
 * (lib/public-surface-allowlist.json) and the set of ids present in public data. It also checks
 * the search index, the sitemap and the JSON-LD. Exits 1 on any finding.
 *
 *   npm run distribution:check
 *   npm run distribution:check -- --propose   # print the allowlist the current output needs, for review
 *
 * The check reads whatever the build reads. It never reads STRATELLAR_PRIVATE_CORPUS_DIR and
 * imports nothing from lib/private/.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import {
  checkPublicSurface,
  checkTextArtifacts,
  knownPublicIds,
  proposeAllowlist,
  type PublicResponse,
  type SurfaceAllowlist,
  type SurfaceFinding,
} from "../lib/public-surface";

type Params = Record<string, string>;
type RouteModule = {
  GET: (request: Request, context?: { params: Promise<Params> }) => Response | Promise<Response>;
  generateStaticParams?: () => Params[] | Promise<Params[]>;
};

const ROOT = process.cwd();
export const ALLOWLIST_PATH = join(ROOT, "lib", "public-surface-allowlist.json");

function routes(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...routes(p));
    else if (name === "route.ts") out.push(p);
  }
  return out;
}

/** Every public API body, as the response baseline collects them. */
export async function collectPublicResponses(): Promise<PublicResponse[]> {
  const out: PublicResponse[] = [];
  for (const file of routes(join(ROOT, "app/api")).sort()) {
    const mod = (await import(pathToFileURL(file).href)) as RouteModule;
    const template = "/" + relative(join(ROOT, "app"), file).replace(/\/route\.ts$/, "");
    const paramSets: Params[] = mod.generateStaticParams ? await mod.generateStaticParams() : [{}];
    for (const params of paramSets) {
      let url = template;
      for (const [k, v] of Object.entries(params)) url = url.replace(`[${k}]`, v);
      const res = await mod.GET(new Request(`http://localhost${url}`), { params: Promise.resolve(params) });
      out.push({ url, template, status: res.status, contentType: res.headers.get("content-type") ?? "", body: new Uint8Array(await res.arrayBuffer()) });
    }
  }
  return out;
}

const readJson = (p: string): unknown => JSON.parse(readFileSync(p, "utf8"));

/** The public data files whose ids may appear in public output. */
export function publicDataValues(root = ROOT): unknown[] {
  const values: unknown[] = [];
  const seed = join(root, "data", "seed");
  for (const f of readdirSync(seed).filter((f) => f.endsWith(".json")).sort()) values.push(readJson(join(seed, f)));
  const registry = join(root, "data", "lifecycle", "registry.json");
  if (existsSync(registry)) values.push(readJson(registry));
  const markets = join(root, "data", "markets");
  if (existsSync(markets))
    for (const d of readdirSync(markets).sort()) {
      const dir = join(markets, d);
      if (!statSync(dir).isDirectory()) continue;
      for (const f of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) values.push(readJson(join(dir, f)));
    }
  return values;
}

/** Search index, sitemap and JSON-LD, built by the same code the site uses. */
export async function publicTextArtifacts(): Promise<{ name: string; value: unknown }[]> {
  const { buildSearchIndex } = await import("../lib/search");
  const sitemap = (await import("../app/sitemap")).default;
  const sd = await import("../lib/structured-data");
  const { getAllEvents, getSourcesByIds } = await import("../lib/data");
  return [
    { name: "search-index", value: buildSearchIndex() },
    { name: "sitemap", value: sitemap() },
    { name: "json-ld:publisher", value: sd.publisherJsonLd() },
    { name: "json-ld:organization", value: sd.organizationJsonLd() },
    { name: "json-ld:website", value: sd.websiteJsonLd() },
    { name: "json-ld:dataset", value: sd.datasetJsonLd() },
    ...getAllEvents().map((e) => ({ name: `json-ld:event:${e.id}`, value: sd.eventJsonLd(e, getSourcesByIds(e.sourceIds)) })),
  ];
}

export async function runDistributionCheck(): Promise<{ responses: number; findings: SurfaceFinding[] }> {
  const responses = await collectPublicResponses();
  const allowlist = readJson(ALLOWLIST_PATH) as SurfaceAllowlist;
  const known = knownPublicIds(publicDataValues());
  const findings = [...checkPublicSurface(responses, allowlist, known), ...checkTextArtifacts(await publicTextArtifacts(), known)];
  return { responses: responses.length, findings };
}

if (require.main === module) {
  void (async () => {
    if (process.argv.includes("--propose")) {
      process.stdout.write(JSON.stringify(proposeAllowlist(await collectPublicResponses()), null, 2) + "\n");
      return;
    }
    const { responses, findings } = await runDistributionCheck();
    for (const f of findings) console.error(`✗ ${f.kind}: ${f.where}: ${f.detail}`);
    if (findings.length) {
      console.error(`\n${findings.length} public-surface finding(s) across ${responses} responses.`);
      process.exit(1);
    }
    console.log(`✓ Public surface: ${responses} responses, search index, sitemap and JSON-LD checked; no unlisted path, unknown id or restricted marker.`);
  })();
}
