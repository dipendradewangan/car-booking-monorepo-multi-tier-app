// Load environment variables from the .env file
// and make them available through process.env.
import "dotenv/config";


/**
 * Read a required environment variable.
 * Throw an error if the variable is missing or empty.
 * This prevents the application from starting
 * with incomplete configuration.
 */
function getRequiredEnv(key: string): string {
    const value = process.env[key];
    if (!value) {
        throw new Error('Missing required environment variable: ' + key);
    }
    return value;
}


/**
 * Read an environment variable as a number.
 * Use the fallback value if the variable is missing.
 * Validate that the number is a positive integer.
 */

function getNumberEnv(key: string, fallback: number): number {
    const value = Number(process.env[key] ?? fallback);

    if (!Number.isInteger(value) || value <= 0) {
        throw new Error(`Invalid numeric environment variable : ${key}=${value}. Must be a positive integer.`);
    }

    return value;
}



/**
 * Centralized application configuration.
 *
 * Other modules should import this object instead
 * of accessing process.env directly.
 */



export const env = {
    // Application environment: development or production.
    NODE_ENV: process.env.NODE_ENV ?? 'development',

    // Port on which the Express server will listen.
    PORT: getNumberEnv('PORT', 4000),

    // MySQL server hostname or IP address.
    DB_HOST: getRequiredEnv('DB_HOST'),

    // MySQL server port.
    DB_PORT: getNumberEnv('DB_PORT', 3306),

    // MySQL authentication username.
    DB_USER: getRequiredEnv('DB_USER'),

    // MySQL authentication password.
    DB_PASSWORD: getRequiredEnv('DB_PASSWORD'),

    // Database used by the application.
    DB_NAME: getRequiredEnv('DB_NAME'),

    // Maximum number of connections in the MySQL pool.
    DB_CONNECTION_LIMIT: getNumberEnv('DB_CONNECTION_LIMIT', 10),

    // Redis server hostname or IP address.
    // Read from the environment to support different deployments.
    REDIS_HOST: getRequiredEnv("REDIS_HOST"),

    // Redis server port.
    // Use the default Redis port if no value is provided.
    REDIS_PORT: getNumberEnv("REDIS_PORT", 6379),
}