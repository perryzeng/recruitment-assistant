const E2E_SCHEMA = "playwright_e2e";

export function buildE2eDatabaseUrl(databaseUrl: string) {
  const url = new URL(databaseUrl);
  url.searchParams.set("schema", E2E_SCHEMA);
  return url.toString();
}
