import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { rename, rm } from "node:fs/promises";

const dist = ".next-build";
const live = ".next";
const previous = ".next-previous";

async function remove(dir) {
  await rm(dir, { recursive: true, force: true, maxRetries: 8, retryDelay: 200 });
}

await remove(dist);

await new Promise((resolve, reject) => {
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "build", "--webpack"], {
    stdio: "inherit",
    env: { ...process.env, NEXT_DIST_DIR: dist },
  });
  child.on("error", reject);
  child.on("exit", (code) => {
    if (code === 0) resolve();
    else reject(new Error(`next build exited with code ${code}`));
  });
});

await remove(previous);
if (existsSync(live)) {
  await rename(live, previous);
}
await rename(dist, live);
await remove(previous).catch((error) => {
  console.warn(`Previous build folder is still in use and was left at ${previous}.`, error instanceof Error ? error.message : error);
});
