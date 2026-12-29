// Fails when the built worker is too big for the Cloudflare free plan
import { execSync } from "node:child_process";

const LIMIT_KIB = 3 * 1024;

const output = execSync("npx wrangler deploy --dry-run", { encoding: "utf8" });
const size = Number(output.match(/gzip: ([\d.]+) KiB/)?.[1]);
if (!size) throw new Error(`No bundle size in the wrangler output:\n${output}`);
console.log(`Worker size: ${size} KiB of ${LIMIT_KIB} KiB`);
if (size > LIMIT_KIB) process.exit(1);
