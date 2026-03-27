export function parsePrismaPgConfig(databaseUrl: string) {
  const url = new URL(databaseUrl);
  const schema = url.searchParams.get("schema") ?? undefined;

  if (schema) {
    url.searchParams.delete("schema");
  }

  return {
    connectionString: url.toString(),
    schema,
  };
}
