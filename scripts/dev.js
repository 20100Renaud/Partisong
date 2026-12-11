import { spawn } from "node:child_process";

const dev = spawn(
  "npx",
  [
    "concurrently",
    "-k",
    "-n",
    "CLIENT,SERVER",
    "-c",
    "cyan,green",
    "npm:client",
    "npm:server",
  ],
  {
    stdio: "inherit",
    shell: false,
  },
);

let stopping = false;

function stop(signal) {
  if (stopping) return;

  stopping = true;

  console.log(`\nSignal ${signal} reçu.`);
  console.log("Arrêt des serveurs...");

  dev.kill(signal);
}

process.on("SIGINT", () => stop("SIGINT"));
process.on("SIGTERM", () => stop("SIGTERM"));

dev.on("error", (error) => {
  console.error("\nImpossible de démarrer les serveurs :", error);
  process.exitCode = 1;
});

dev.on("close", (code, signal) => {
  if (stopping) {
    console.log("\nArrêt des serveurs terminé.");
  }

  process.exitCode = code ?? (signal ? 1 : 0);
});
