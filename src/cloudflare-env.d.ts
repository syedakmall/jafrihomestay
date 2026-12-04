// Bindings this app adds to the Worker (see wrangler.jsonc).
declare global {
  interface CloudflareEnv {
    HYPERDRIVE?: { connectionString: string };
  }
}

export {};
