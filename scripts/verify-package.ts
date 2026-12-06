/**
 * Verify a distribution package directory.
 *
 *   npx tsx scripts/verify-package.ts <package dir> [--expect-manifest-digest <sha256>]
 *
 * Recomputes every file digest, byte and row count, the record index, projectionDigest and
 * graphDigest; rejects unknown files, unknown manifest keys, unknown categories and licence
 * references. Prints the manifest digest on success; exits 1 and lists the problems otherwise.
 *
 * The checks recompute from the package's own files, so they catch an edit to one file but not a
 * consistent rewrite of the whole package. Pass the manifest digest recorded at delivery with
 * --expect-manifest-digest to bind the package to what was delivered.
 */
import path from "node:path";
import { pathToFileURL } from "node:url";
import { verifyPackage } from "../lib/private/package";

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const flag = args.indexOf("--expect-manifest-digest");
  const expectManifestDigest = flag >= 0 ? args[flag + 1] : undefined;
  const rest = flag >= 0 ? args.filter((_, i) => i !== flag && i !== flag + 1) : args;
  if (rest.length !== 1 || (flag >= 0 && !/^[0-9a-f]{64}$/.test(expectManifestDigest ?? ""))) {
    console.error("usage: verify-package <package dir> [--expect-manifest-digest <sha256>]");
    process.exit(2);
  }
  const result = verifyPackage(path.resolve(rest[0]), { expectManifestDigest });
  if (result.ok) console.log(result.manifestDigest);
  else {
    for (const e of result.errors) console.error(`verify-package: ${e}`);
    process.exit(1);
  }
}
