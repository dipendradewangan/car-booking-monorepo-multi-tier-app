import app from "./app.js";
import { env } from "./config/env.js";
import { initializeDatabase } from "./database/initialize.js";
import { testDatabaseConnection } from "./database/connection.js";
import { runMigrations } from "./database/migrate.js";
import { initializeRedis } from "./redis/connection.js";
import { gracefulShutdown } from "./utils/shutdown.js";

/**
 * Initialize all required application dependencies
 * before starting the Express HTTP server.
 */
async function startServer(): Promise<void> {
    try {

        console.log("Initialize Database...");

        // Step 1: Create the database if it does not exist.
        await initializeDatabase();

        // Step 2: Verify the MySQL connection pool.
        await testDatabaseConnection();

        // Step 3: Execute pending database migrations.
        await runMigrations();

        // Step 4: Initialize and verify the Redis connection.
        await initializeRedis();

        // Step 5: Start the HTTP server and retain its
        // reference so it can be closed during shutdown.
        const server = app.listen(env.PORT, () => {
            console.log(
                `API Server is running at http://localhost:${env.PORT}`
            );
        });

        // Handle HTTP server errors, such as a port
        // that is already occupied by another process.
        server.on("error", (error) => {
            console.error("HTTP Server Error:", error);
            process.exit(1);
        });

        // Step 6: Handle termination initiated by Control + C.
        process.on("SIGINT", () => {
            void gracefulShutdown(server, "SIGINT");
        });

        // Step 7: Handle termination requested by the
        // operating system or container management tools.
        process.on("SIGTERM", () => {
            void gracefulShutdown(server, "SIGTERM");
        });

    } catch (error) {

        // Report application initialization failures.
        console.error("Application Startup Failed:", error);

        // Prevent the application from running when
        // required dependencies fail to initialize.
        process.exit(1);
    }
}

// Execute the application startup function.
void startServer();
