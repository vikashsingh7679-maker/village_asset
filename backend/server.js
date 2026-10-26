import process from "node:process";
import { createApp } from "./src/app.js";
import { loadConfig } from "./src/config.js";
import { loadEnvFile } from "./src/loadEnvFile.js";

loadEnvFile();
const config = loadConfig();
const app = createApp({ config });
const server = app.listen(config.port, () => {
  console.log(`Village Asset API listening on port ${config.port} (${config.nodeEnv})`);
});

function stop() {
  server.close(() => process.exit(0));
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
