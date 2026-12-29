import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

/**
 * Initialize the application database.
 *
 * This function connects to the MySQL server
 * and creates the application database if it
 * does not already exist.
 */

export async function initializeDatabase(): Promise<void> {

    // Validate the database name before using it
    // as an identifier in the SQL query.
    if (!/^[a-zA-Z0-9_]{1,64}$/.test(env.DB_NAME)) {
        throw new Error("Invalid database name");
    }

    // Connect directly to the MySQL server.
    // Do not specify a database because it
    // may not have been created yet.

    const connection = await mysql.createConnection({
        host: env.DB_HOST,
        port: env.DB_PORT,
        user: env.DB_USER,
        password: env.DB_PASSWORD,
        // Allow RSA public key retrieval only for local development
        // using the loopback address or the Docker Compose MySQL service.
        allowPublicKeyRetrieval:
            env.NODE_ENV === "development" &&
            ["127.0.0.1", "mysql"].includes(env.DB_HOST),
    })

    try {
        // Create the database only if it does not exist.
        // Existing databases and their data remain unchanged.
        await connection.query(
            `CREATE DATABASE IF NOT EXISTS \`${env.DB_NAME}\`
            CHARACTER SET utf8mb4
            COLLATE utf8mb4_0900_ai_ci`
        );

        console.log(`Database '${env.DB_NAME}' is ready`);
    }
    finally {
        // Always close the temporary connection,
        // even if database creation fails.
        await connection.end();
    }
}