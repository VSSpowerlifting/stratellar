/**
 * Public response baseline: calls every app/api route handler for every static
 * param set and prints one line per served body, `sha256  url`, sorted by url.
 *
 *   npx tsx scripts/public-response-baseline.ts > before.txt
 *   (change code)
 *   npx tsx scripts/public-response-baseline.ts > after.txt
 *   diff before.txt after.txt
 *
 * A change that is meant to leave the public contract alone should produce no
 * diff. The script reads the seed through the same loaders the routes use and
 * writes nothing to the repository.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

type Params = Record<string, string>;
type RouteModule = {
  GET: (request: Request, context?: { params: Promise<Params> }) => Response | Promise<Response>;
  generateStaticParams?: () => Params[] | Promise<Params[]>;
};

const ROOT = process.cwd();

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

export async function publicResponseHashes(): Promise<Map<string, string>> {
  const hashes = new Map<string, string>();
  for (const file of routes(join(ROOT, "app/api")).sort()) {
    const mod = (await import(pathToFileURL(file).href)) as RouteModule;
    const template = "/" + relative(join(ROOT, "app"), file).replace(/\/route\.ts$/, "");
    const paramSets: Params[] = mod.generateStaticParams ? await mod.generateStaticParams() : [{}];
    for (const params of paramSets) {
      let url = template;
      for (const [k, v] of Object.entries(params)) url = url.replace(`[${k}]`, v);
      const res = await mod.GET(new Request(`http://localhost${url}`), { params: Promise.resolve(params) });
      const body = Buffer.from(await res.arrayBuffer());
      hashes.set(url, `${res.status} ${createHash("sha256").update(body).digest("hex")}`);
    }
  }
  return hashes;
}

if (require.main === module) {
  void publicResponseHashes().then((hashes) => {
    for (const url of [...hashes.keys()].sort()) process.stdout.write(`${hashes.get(url)}  ${url}\n`);
  });
}
