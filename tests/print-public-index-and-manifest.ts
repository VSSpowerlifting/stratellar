/**
 * Prints the public record index and dataset manifest as one JSON array. The package-consumer test
 * runs this file in a child process, with and without STRATELLAR_PRIVATE_CORPUS_DIR, to show that
 * configuring a private corpus changes neither public response.
 *
 * It is a file rather than an inline ES-module string because the repository is CommonJS: tsx
 * compiles lib/*.ts to CommonJS, and Node 20 and 22 cannot see those named exports from an
 * `--input-type=module` script. Run as a file under `--import tsx`, the imports resolve the same
 * way on every supported Node version, as they do for the repository's other scripts.
 */
import { buildRecordIndex } from "../lib/record-index";
import { buildDatasetManifest } from "../lib/dataset-manifest";

process.stdout.write(JSON.stringify([buildRecordIndex(), buildDatasetManifest()]));
