
import { pool } from "./connection.js";
import type { RowDataPacket } from "mysql2/promise";
import { migrations } from "./migrations/index.js";

/**
 * Initialize the migration tracking table.
 *
 * This table stores the history of successfully
 * executed database migrations.
 *
 * It prevents the same migration from being
 * executed repeatedly on every application startup.
 */
export async function initializeMigrations(): Promise<void> {

    // Create the migration tracking table only
    // if it does not already exist.
    await pool.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            version VARCHAR(100) NOT NULL UNIQUE,
            description VARCHAR(255) NOT NULL,
            executed_at TIMESTAMP NOT NULL
                DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB
          DEFAULT CHARSET=utf8mb4
          COLLATE=utf8mb4_0900_ai_ci
    `);

    console.log("Migration tracking table is ready");
}

/**
 * Defines the structure of migration records
 * returned by the MySQL database.
 */
interface MigrationRecord extends RowDataPacket {
    version: string;
}

/**
 * Execute pending database migrations and
 * maintain their execution history.
 */
export async function runMigrations(): Promise<void> {

    // Ensure the migration tracking table exists
    // before checking previously executed migrations.
    await initializeMigrations();

    // Acquire a dedicated connection from the pool.
    const connection = await pool.getConnection();

    try {

        // Retrieve previously executed migration versions.
        const [rows] = await connection.query<MigrationRecord[]>(`
            SELECT version FROM schema_migrations
        `);

        // Store executed versions in a Set for
        // efficient lookup and duplicate prevention.
        const executedMigrations = new Set(
            rows.map((row) => row.version)
        );

        // Process all registered migrations in sequence.
        for (const migration of migrations) {

            // Skip migrations that have already
            // been successfully executed.
            if (executedMigrations.has(migration.version)) {
                continue;
            }

            console.log(
                `Running migration: ${migration.version} - ${migration.description}`
            );

            // Execute the required database schema changes.
            await migration.up(connection);

            // Record the migration only after successful execution.
            // Use parameterized values to prevent SQL injection.
            await connection.execute(
                `INSERT INTO schema_migrations
                    (version, description)
                 VALUES (?, ?)`,
                [migration.version, migration.description]
            );

            // Update the in-memory migration history.
            executedMigrations.add(migration.version);

            console.log(
                `Migration ${migration.version} completed`
            );
        }

        console.log("All database migrations are up to date");

    } finally {

        // Always return the connection to the pool,
        // even if a migration fails.
        connection.release();
    }
}
