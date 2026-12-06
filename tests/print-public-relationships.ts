/**
 * Prints the served body of /api/v1/relationships. The relationships test runs this file in a child
 * process, with and without STRATELLAR_PRIVATE_CORPUS_DIR, to show that configuring a private
 * corpus does not change the public representation. It is a file, run under `--import tsx`, for the
 * reason given in print-public-index-and-manifest.ts.
 */
import { publicRelationships } from "../lib/public-relationships";

process.stdout.write(JSON.stringify(publicRelationships(), null, 2));
