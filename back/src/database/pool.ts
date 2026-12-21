import pg from "pg";
import { databaseUrl } from "./config.js";

export function createPool(): pg.Pool {
  return new pg.Pool({ connectionString: databaseUrl() });
}
