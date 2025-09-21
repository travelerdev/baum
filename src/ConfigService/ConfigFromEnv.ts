import { BaumService } from "../Service.ts";
import {
  CONFIG_SERVICE_TOKEN,
  ConfigServiceInstance
} from "./ConfigService.ts";
import { BaseConfigServiceImplementation } from "./BaseConfigServiceImplementation.ts";
import path from "path";
import fs from "fs";

export class ConfigFromEnv extends BaumService({
  serviceToken: CONFIG_SERVICE_TOKEN,
  factory: async (): Promise<ConfigServiceInstance<false>> =>
    new BaseConfigServiceImplementation(process.env, false)
}) {}

let globallyHasAutoloadedEnvFile = false;

export class ConfigFromEnvFile extends BaumService({
  serviceToken: CONFIG_SERVICE_TOKEN,
  factory: async (): Promise<ConfigServiceInstance<false>> => {
    await findAndLoadRelevantEnvFile();

    return new BaseConfigServiceImplementation(process.env, false);
  }
}) {}

// Try and resolve .env files upward with the following pattern:
// - 1 Start at local directory.
// - 2 Check for .env, .env.local, .env.development, .env.production, .env.test (in that order, with the latter filtered based on NODE_ENV)
// - 3 If found, load it, set globallyHasAutoloadedEnvFile to true, and return.
// - 4 Iterate up until the next directory with a package.json file in it. If `/` is reached, return with an empty env.
// - 5 Recurse to step 2 with new directory.
async function findAndLoadRelevantEnvFile(): Promise<void> {
  if (globallyHasAutoloadedEnvFile) {
    return;
  }

  let currentDir = process.cwd();
  while (true) {
    if (await loadRelevantEnvFile(currentDir)) {
      return;
    } else {
      // No env file found in this directory, break or continue up.
      while (true) {
        const parentDir = path.dirname(currentDir);
        if (parentDir === currentDir) {
          // reached root without a success - just bail.
          return;
        } else if (fs.existsSync(path.join(parentDir, "package.json"))) {
          // found a package.json, stop climbing and try this directory.
          break;
        } else {
          // We'll keep working from here
          currentDir = parentDir;
        }
      }
    }
  }

  async function loadRelevantEnvFile(currentDir: string): Promise<boolean> {
    const dotenv = await import("dotenv");
    
    const envPaths = [
      path.resolve(currentDir, ".env"),
      path.resolve(currentDir, ".env.local"),
      process.env.NODE_ENV === "development"
        ? path.resolve(currentDir, ".env.development")
        : null,
      process.env.NODE_ENV === "production"
        ? path.resolve(currentDir, ".env.production")
        : null,
      process.env.NODE_ENV === "test"
        ? path.resolve(currentDir, ".env.test")
        : null
    ];

    // Check which file paths in envPaths actually exist on disk
    const envPath: string = envPaths.find(
      (path) => !!path && fs.existsSync(path)
    ) as string;

    if (envPath) {
      console.log("Loading env file: " + envPath);

      dotenv.config({
        path: envPath
      });
      globallyHasAutoloadedEnvFile = true;
      return true;
    } else {
      return false;
    }
  }
}
