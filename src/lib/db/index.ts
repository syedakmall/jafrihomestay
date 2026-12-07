import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import * as schema from "./schema";

const DEV_POOL_SIZE = 5;

const WORKER_POOL_SIZE = 1;

function connect(url: string, max: number) {
  const client = postgres(url, { max, prepare: false, fetch_types: false, idle_timeout: 20 });
  return drizzle(client, { schema });
}

type Db = ReturnType<typeof connect>;

declare global {
  var __jafriDb: Db | undefined;
}

const perRequest = new WeakMap<object, Db>();

function workersContext() {
  try {
    return getCloudflareContext();
  } catch {
    return null;
  }
}

function requestDb(ctx: object, url: string | undefined): Db {
  const existing = perRequest.get(ctx);
  if (existing) return existing;
  if (!url) throw new Error("No database: set the DATABASE_URL secret");
  const db = connect(url, WORKER_POOL_SIZE);
  perRequest.set(ctx, db);
  return db;
}

function sharedDb(): Db {
  if (!globalThis.__jafriDb) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set (see .env.example)");
    globalThis.__jafriDb = connect(url, DEV_POOL_SIZE);
  }
  return globalThis.__jafriDb;
}

export function getDb(): Db {
  const cf = workersContext();
  return cf ? requestDb(cf.ctx, cf.env.DATABASE_URL ?? process.env.DATABASE_URL) : sharedDb();
}
