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
    detached: true,
  },
);

let stopping = false;
let cleanupStarted = false;
let devExitCode = 0;

function normalizeExitCode(code) {
  return Number.isInteger(code) && code > 0 ? code : 1;
}

function stop(signal) {
  if (stopping) return;

  stopping = true;

  console.log(`\nSignal ${signal} reçu.`);
  console.log("Arrêt des serveurs...");

  devExitCode = 0;

  try {
    process.kill(-dev.pid, "SIGTERM");
  } catch (error) {
    if (error.code !== "ESRCH") {
      console.error("Erreur lors de l'arrêt du groupe :", error);
    }
  }
}

process.on("SIGINT", () => stop("SIGINT"));
process.on("SIGTERM", () => stop("SIGTERM"));

dev.on("error", (error) => {
  console.error("\nImpossible de démarrer les serveurs :");
  console.error(error);

  devExitCode = 1;
});

dev.on("close", (code, signal) => {
  if (cleanupStarted) return;
  cleanupStarted = true;

  if (stopping) {
    console.log("\nArrêt des serveurs terminé.");
  } else {
    devExitCode = normalizeExitCode(code);

    console.error(
      `\nArrêt inattendu de concurrently (code : ${code}, signal : ${signal}).`,
    );
  }

  const finalExitCode = devExitCode;

  if (finalExitCode === 0) {
    console.log("\nEnvironnement arrêté correctement.");
  } else {
    console.error(`\nArrêt terminé avec une erreur (code : ${finalExitCode}).`);
  }

  process.exit(finalExitCode);
});
