import fs from "fs";
import os from "os";
import path from "path";
import drizzleConfig from "../drizzle.config";

export type Config = {
  dbUrl: string;
  currentUserName: string;
};

type RawConfig = {
  db_url?: string;
  current_user_name: string;
};

type DrizzleConfig = {
  dbCredentials?: {
    url?: string;
  };
};

function getConfigFilePath(): string {
  return path.join(os.homedir(), ".gatorconfig.json");
}

function writeConfig(cfg: Config): void {
  const rawConfig: RawConfig = {
    db_url: cfg.dbUrl,
    current_user_name: cfg.currentUserName,
  };

  fs.writeFileSync(
    getConfigFilePath(),
    JSON.stringify(rawConfig, null, 2)
  );
}

function validateConfig(rawConfig: any): Config {
  if (
    typeof rawConfig !== "object" ||
    typeof rawConfig.current_user_name !== "string"
  ) {
    throw new Error("invalid config");
  }

  const drizzleUrl = (drizzleConfig as DrizzleConfig).dbCredentials?.url;
  const rawDbUrl =
    typeof rawConfig.db_url === "string" &&
    rawConfig.db_url !== "postgres://example"
      ? rawConfig.db_url
      : undefined;

  const dbUrl = process.env.GATOR_DB_URL || rawDbUrl || drizzleUrl;

  if (!dbUrl || typeof dbUrl !== "string") {
    throw new Error("invalid db url in config");
  }

  return {
    dbUrl,
    currentUserName: rawConfig.current_user_name,
  };
}

export function readConfig(): Config {
  const configPath = getConfigFilePath();

  if (!fs.existsSync(configPath)) {
    throw new Error(`Config file not found: ${configPath}`);
  }

  const fileContents = fs.readFileSync(configPath, "utf-8");
  const parsed = JSON.parse(fileContents);

  return validateConfig(parsed);
}

export function setUser(userName: string): void {
  let cfg: Config;

  if (fs.existsSync(getConfigFilePath())) {
    cfg = readConfig();

    // ensure default dbUrl exists
    if (!cfg.dbUrl) {
      cfg.dbUrl = "postgres://example";
    }
  } else {
    cfg = {
      dbUrl: "postgres://example",
      currentUserName: "",
    };
  }

  cfg.currentUserName = userName;

  writeConfig(cfg);
}