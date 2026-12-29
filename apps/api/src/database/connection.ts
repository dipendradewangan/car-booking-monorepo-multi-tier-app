import mysql from 'mysql2/promise';
import { env } from "../config/env.js";

/**
 * Create a reusable MySQL connection pool.
 *
 * A connection pool allows multiple database
 * operations without creating a new connection
 * for every API request.
 */


export const pool = mysql.createPool({
    // MySQL server hostname or IP address.
    host: env.DB_HOST,

    // MySQL server port.
    port: env.DB_PORT,

    // Database authentication credentials.
    user: env.DB_USER,
    password: env.DB_PASSWORD,

    // Application database name.
    database: env.DB_NAME,

    // Wait for an available connection when
    // all pool connections are currently busy.
    waitForConnections: true,

    // Support Unicode characters, including emojis.
    connectionLimit: env.DB_CONNECTION_LIMIT,
    queueLimit: 0,
    charset: 'utf8mb4',

    // Allow RSA public key retrieval only for local development
    // using the loopback address or the Docker Compose MySQL service.
    allowPublicKeyRetrieval:
        env.NODE_ENV === "development" &&
        ["127.0.0.1", "mysql"].includes(env.DB_HOST),
})


/**
 * Verify that the connection pool can successfully
 * communicate with the application database.
 */

export async function testDatabaseConnection(): Promise<void> {
    // Acquire an available connection from the pool.

    const connection = await pool.getConnection();

    try {
        // Send a ping to verify database connectivity.
        await connection.ping();
        console.log("MySQL connection pool is ready");
    }
    finally {
        // Return the connection to the pool instead
        // of closing it, so it can be reused.
        connection.release();
    };
}