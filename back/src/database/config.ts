const DEFAULT_DATABASE_URL =
  "postgres://postgres:postgres@localhost:5432/code_review";

export function databaseUrl(): string {
  return process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL;
}
