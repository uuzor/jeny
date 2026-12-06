import { handlers } from "@/auth";

// Auth.js route handler (Next 16). Default runtime is Node.js: sign-in
// upserts the user row in Postgres via lib/db.ts (pg). Do not export
// `runtime` here — Cache Components in Next 16 rejects it.
export const { GET, POST } = handlers;
