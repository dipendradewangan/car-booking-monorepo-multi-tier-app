import { createClient } from "redis";
import { env } from "../config/env.js";

/**
 * Create a shared Redis client for the application.
 *
 * Reusing a single client avoids unnecessary connections
 * and allows multiple modules to access Redis efficiently.
 */

export const redisClient = createClient({
    socket: {
        // Read Redis server address from environment configuration.
        host: env.REDIS_HOST,

        // Read Redis server port from environment configuration.
        port: env.REDIS_PORT,

        // Maximum time allowed to establish a connection.
        connectTimeout: 5000,

        // Configure automatic reconnection after connection failure.
        reconnectStrategy: (retries) => { 
            // Stop reconnecting after the maximum retry limit.
            if(retries >= 5){
                return new Error("Redis Maximum reconnection attempts reached");
            }

            // Gradually increase the delay between retry attempts.
            return Math.min(500 * (retries+1),3000);


        },
    },
});

/**
 * Register an error listener to handle Redis connection
 * and communication errors without unhandled error events.
 */
redisClient.on("error", (error) => {
    console.error("Redis Error:", error.message);
});

// Notify when Redis is ready to accept commands.
redisClient.on("ready", () => {
    console.log("Redis client is ready");
});


// Notify when the client attempts to reconnect.
redisClient.on("reconnecting",()=>{
    console.log("Reconnecting to Redis...");
})

/**
 * Initialize and verify the Redis connection
 * before starting the application server.
 */
export async function initializeRedis(): Promise<void> {

    // Establish a connection if the client is not already open.
    if (!redisClient.isOpen) {
        await redisClient.connect();
    }

    // Send a PING command to verify Redis connectivity.
    const response = await redisClient.ping();

    // Ensure Redis responds correctly before continuing.
    if (response !== "PONG") {
        throw new Error("Redis health check failed");
    }

    console.log("Redis connection verified:", response);
}