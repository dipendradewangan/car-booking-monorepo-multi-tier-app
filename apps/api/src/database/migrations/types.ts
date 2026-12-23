import type {PoolConnection} from "mysql2/promise";



/**
 * Defines the common structure that every
 * database migration must follow.
 */

export interface Migration {
     // Unique identifier used to track migration history.
     version: string;

     // Human-readable explanation of the migration.
     description: string;

     // Executes the required database schema changes.
     up(connection: PoolConnection): Promise<void>;
}