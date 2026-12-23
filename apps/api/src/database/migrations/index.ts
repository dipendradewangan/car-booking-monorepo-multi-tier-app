import type { Migration } from "./types.js";

/**
 * Central registry of all database migrations.
 *
 * Register migrations in chronological order
 * to maintain their execution sequence.
 */
export const migrations: Migration[] = [];