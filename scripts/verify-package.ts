/**
 * Verify a distribution package directory.
 *
 *   npx tsx scripts/verify-package.ts <package dir>
 *
 * Recomputes every file digest, byte and row count, the record index, projectionDigest and
 * graphDigest; rejects unknown files, unknown manifest keys, unknown categories and licence
 * references. Prints the manifest digest on success; exits 1 and lists the problems otherwise.
 */
import path from "node:path";
import { pathToFileURL } from "node:url";
import { verifyPackage } from "../lib/private/package";

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = process.argv[2];
  if (!dir || process.argv.length > 3) {
    console.error("usage: verify-package <package dir>");
    process.exit(2);
  }
  const result = verifyPackage(path.resolve(dir));
  if (result.ok) console.log(result.manifestDigest);
  else {
    for (const e of result.errors) console.error(`verify-package: ${e}`);
    process.exit(1);
  }
}
