import * as dotenv from "dotenv";

// load environment variables from .env as early as possible
dotenv.config();

// bootstrap the real app after envs are loaded
import("./app").catch((err) => {
  console.error("Failed to start app:", err);
  process.exit(1);
});

// no-op placeholder so tsx has a module to execute
export {};
