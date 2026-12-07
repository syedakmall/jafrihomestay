// Secrets and bindings this app reads from the Worker env.
declare global {
  interface CloudflareEnv {
    DATABASE_URL?: string;
  }
}

export {};
