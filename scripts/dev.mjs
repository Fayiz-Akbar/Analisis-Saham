import { spawn, spawnSync } from "node:child_process";

const SERVICES = [
  { name: "backend", color: "\x1b[36m", args: ["run", "dev", "--prefix", "backend"] },
  { name: "frontend", color: "\x1b[35m", args: ["run", "dev", "--prefix", "frontend"] },
];

const RESET = "\x1b[0m";
const isWindows = process.platform === "win32";
const children = new Map();
let shuttingDown = false;

const pipePrefixed = (stream, label, target) => {
  let buffer = "";
  stream.on("data", (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      target.write(`${label} ${line}\n`);
    }
  });
  stream.on("end", () => {
    if (buffer.length > 0) {
      target.write(`${label} ${buffer}\n`);
      buffer = "";
    }
  });
};

const killProcessTree = (child) => {
  if (!child || child.exitCode !== null || child.killed) return;
  if (isWindows && child.pid) {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
    });
  } else {
    child.kill("SIGTERM");
  }
};

const shutdown = (exitCode = 0) => {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children.values()) {
    killProcessTree(child);
  }
  process.exit(exitCode);
};

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

for (const svc of SERVICES) {
  const label = `${svc.color}[${svc.name}]${RESET}`;
  const child = spawn("npm", svc.args, {
    stdio: ["inherit", "pipe", "pipe"],
    shell: isWindows,
    env: { ...process.env, FORCE_COLOR: "1" },
  });

  children.set(svc.name, child);
  pipePrefixed(child.stdout, label, process.stdout);
  pipePrefixed(child.stderr, label, process.stderr);

  child.on("error", (err) => {
    process.stderr.write(`${label} Gagal menjalankan service: ${err.message}\n`);
    shutdown(1);
  });

  child.on("exit", (code) => {
    children.delete(svc.name);
    if (!shuttingDown && code && code !== 0) {
      process.stderr.write(`${label} Berhenti dengan exit code ${code}. Menghentikan proses lain...\n`);
      shutdown(code);
    } else if (children.size === 0) {
      process.exit(code ?? 0);
    }
  });
}
