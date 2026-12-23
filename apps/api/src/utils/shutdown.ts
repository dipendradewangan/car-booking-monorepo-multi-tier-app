
import type { Server } from "node:http";
import { pool } from "../database/connection.js";
import { redisClient } from "../redis/connection.js";

// Prevent multiple shutdown operations from running simultaneously.
let isShuttingDown = false;

/**
 * Safely close the HTTP server and external resources
 * before terminating the application process.
 */
export async function gracefulShutdown(
    server: Server,
    signal: string
): Promise<void> {

    // Ignore additional termination signals during shutdown.
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    console.log(`\nReceived ${signal}. Shutting down...`);

    // Force termination if graceful shutdown takes too long.
    const shutdownTimeout = setTimeout(() => {
        console.error("Graceful shutdown timed out");
        process.exit(1);
    }, 10000);

    try {

        // Stop accepting new HTTP requests and wait
        // for existing requests to complete.
        await new Promise<void>((resolve, reject) => {
            server.close((error) => {
                if (error) {
                    reject(error);
                } else {
                    resolve();
                }
            });
        });

        console.log("HTTP server closed");

        // Close both external resources and collect their results.
        const results = await Promise.allSettled([
            pool.end(),
            redisClient.isOpen
                ? redisClient.close()
                : Promise.resolve(),
        ]);

        // Report any resource cleanup failures.
        for (const result of results) {
            if (result.status === "rejected") {
                throw result.reason;
            }
        }

        console.log("MySQL connection pool closed");
        console.log("Redis connection closed");
        console.log("Graceful shutdown completed");

        // Exit successfully after all resources are released.
        process.exitCode = 0;

    } catch (error) {

        // Report shutdown failures and terminate the process.
        console.error("Graceful shutdown failed:", error);
        process.exit(1);

    } finally {

        // Remove the timeout after shutdown completes.
        clearTimeout(shutdownTimeout);
    }
}
