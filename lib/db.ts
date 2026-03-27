import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { loadDatabaseUrl } from "./env";
import { parsePrismaPgConfig } from "./db/parse-prisma-pg-config";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function getDbInstance() {
  if (!globalForPrisma.prisma) {
    const { connectionString, schema } = parsePrismaPgConfig(loadDatabaseUrl());
    globalForPrisma.prisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString }, { schema }),
      log: ["warn", "error"],
    });
  }

  return globalForPrisma.prisma;
}

export const db = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getDbInstance();
    const value = Reflect.get(client as object, prop, receiver);

    return typeof value === "function" ? value.bind(client) : value;
  },
});
