import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("../../", import.meta.url));
const frontend = path.join(root, "frontend");
const project = "ecommerce-e2e-" + randomUUID().slice(0, 12);
const webPort = process.env.E2E_WEB_PORT || "15173";
const apiPort = process.env.E2E_API_PORT || "18000";
const env = { ...process.env, WEB_PORT: webPort, API_PORT: apiPort, E2E_BASE_URL: "http://127.0.0.1:" + webPort };

function run(command, args, cwd = root) {
  const result = spawnSync(command, args, { cwd, env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(command + " başarısız oldu.");
}

try {
  run("docker", ["compose", "-p", project, "up", "--build", "-d", "--wait"]);
  run(process.execPath, [path.join(frontend, "node_modules", "@playwright", "test", "cli.js"), "test"], frontend);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  try {
    // Only this run's uniquely named temporary Compose project is removed.
    run("docker", ["compose", "-p", project, "down", "--volumes", "--remove-orphans", "--rmi", "local"]);
  } catch (error) {
    console.error("Geçici Compose projesi temizlenemedi:", project, error.message);
    process.exitCode = 1;
  }
}
