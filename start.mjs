import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const windows = process.platform === "win32";
const python = windows ? ".venv/Scripts/python.exe" : ".venv/bin/python";
function run(command, ...args) {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(1);
}
if (!existsSync(python))
  run(windows ? "python" : "python3", "-m", "venv", ".venv");
run(
  python,
  "-m",
  "pip",
  "install",
  "--disable-pip-version-check",
  "-r",
  "requirements.txt",
);
if (!existsSync("node_modules/next/dist/bin/next"))
  run(
    process.execPath,
    process.env.npm_execpath,
    "ci",
    "--no-audit",
    "--no-fund",
  );
const api = spawn(
  python,
  ["backend.py", "runserver", "127.0.0.1:8000", "--noreload"],
  { stdio: "inherit" },
);
const ui = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "dev",
    "--webpack",
    "-H",
    "127.0.0.1",
    "-p",
    "3000",
  ],
  { stdio: "inherit" },
);
function stop(code) {
  api.kill();
  ui.kill();
  process.exit(code ?? 0);
}
api.on("exit", stop);
ui.on("exit", stop);
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
