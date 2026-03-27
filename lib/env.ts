type RuntimeEnv = {
  DATABASE_URL: string;
  NEXTAUTH_SECRET: string;
  ANTHROPIC_API_KEY: string;
  UPLOAD_DIR: string;
};

const requiredKeys: Array<keyof RuntimeEnv> = [
  "DATABASE_URL",
  "NEXTAUTH_SECRET",
  "ANTHROPIC_API_KEY",
  "UPLOAD_DIR",
];

export function loadEnv(): RuntimeEnv {
  const env = {} as RuntimeEnv;

  for (const key of requiredKeys) {
    const value = process.env[key];

    if (!value) {
      throw new Error(`Missing required env var: ${key}`);
    }

    env[key] = value;
  }

  return env;
}

export function loadDatabaseUrl(): string {
  const value = process.env.DATABASE_URL;

  if (!value) {
    throw new Error("Missing required env var: DATABASE_URL");
  }

  return value;
}

export function loadNextAuthSecret(): string {
  const value = process.env.NEXTAUTH_SECRET;

  if (!value) {
    throw new Error("Missing required env var: NEXTAUTH_SECRET");
  }

  return value;
}
