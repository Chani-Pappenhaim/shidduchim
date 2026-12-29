// Starts the built worker locally and checks that its main pages answer
import { spawn, execSync } from "node:child_process";
import { randomBytes } from "node:crypto";

const PORT = 8787;
const ORIGIN = `http://localhost:${PORT}`;
const START_TIMEOUT_MS = 60_000;

// Path, expected status, and text the page must contain or the address it must redirect to
const CHECKS = [
  ["/login", 200, "שלום שוב"],
  ["/register", 200, "acceptTerms"],
  ["/terms", 200, "תנאי שימוש"],
  ["/privacy", 200, "מדיניות פרטיות"],
  ["/dashboard", 307, "/login"],
  ["/candidates", 307, "/login"],
  ["/api/cron/daily", 401, "unauthorized"],
  ["/no-such-page", 404, ""],
];

const secret = () => randomBytes(32).toString("hex");
const vars = { SESSION_SECRET: secret(), ENCRYPTION_KEY: secret(), CRON_SECRET: secret(), APP_URL: ORIGIN };

async function waitUntilUp() {
  const deadline = Date.now() + START_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      await fetch(`${ORIGIN}/login`);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error("The worker did not start in time");
}

async function check([path, status, expected]) {
  const response = await fetch(ORIGIN + path, { redirect: "manual" });
  const content = (response.headers.get("location") ?? "") + (await response.text());
  const ok = response.status === status && content.includes(expected);
  console.log(`${ok ? "ok  " : "FAIL"} ${path} ${response.status}`);
  return ok;
}

const args = ["wrangler", "dev", "--port", String(PORT), ...Object.entries(vars).flatMap(([key, value]) => ["--var", `${key}:${value}`])];
const isWindows = process.platform === "win32";
const server = spawn("npx", args, { stdio: ["ignore", "ignore", "inherit"], shell: isWindows, detached: !isWindows });

try {
  await waitUntilUp();
  const results = [];
  for (const item of CHECKS) results.push(await check(item));
  process.exitCode = results.every(Boolean) ? 0 : 1;
} finally {
  if (isWindows) execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: "ignore" });
  else process.kill(-server.pid);
}
