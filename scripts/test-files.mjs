// Runs only the given test files, each with its own runner. Used by `comandos.arquivo` in docs/.spec-system.json.
// usage (from the repo root): node scripts/test-files.mjs python/tests/test_special.py web/src/lib/format.test.ts
import { spawnSync } from "node:child_process";

const files = process.argv.slice(2).map((file) => file.replaceAll("\\", "/").replace(/^\.\//, ""));
const within = (dir, pattern) => files.filter((file) => file.startsWith(`${dir}/`) && pattern.test(file)).map((file) => file.slice(dir.length + 1));

const runs = [
  // PYTHONPATH beats the editable install, so a copy of the repo tests its own source, not the original's.
  { cwd: "python", command: ["uv", "run", "pytest", "-q"], files: within("python", /^python\/tests\/.*\.py$/), env: { PYTHONPATH: "src" } },
  { cwd: "web", command: ["npx", "vitest", "run"], files: within("web", /\.test\.ts$/) },
  { cwd: "web", command: ["npx", "playwright", "test"], files: within("web", /^web\/tests\/.*\.spec\.ts$/) },
].filter((run) => run.files.length);

const known = runs.reduce((total, run) => total + run.files.length, 0);
if (!files.length || known !== files.length) {
  console.error(`no runner for some of: ${files.join(", ") || "(no files given)"}`);
  process.exit(2);
}

let failed = false;
for (const { cwd, command, files: own, env } of runs) {
  const [program, ...args] = command;
  const { status } = spawnSync(program, [...args, ...own], { cwd, stdio: "inherit", env: { ...process.env, ...env } });
  failed ||= status !== 0;
}
process.exit(failed ? 1 : 0);
