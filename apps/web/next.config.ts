import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Resolve the current configuration file's directory.
const currentDir = path.dirname(fileURLToPath(import.meta.url));

export default function nextConfig(phase: string): NextConfig {
    return {
        // Use separate directories for development and production builds.
        distDir:
            phase === PHASE_DEVELOPMENT_SERVER
                ? ".next"
                : "build",

        // Generate a minimal, self-contained production server.
        output: "standalone",

        // Include dependencies located in the monorepo root.
        outputFileTracingRoot: path.resolve(currentDir, "../.."),

        // Preserve the existing Tailwind CSS configuration.
        turbopack: {
            rules: {
                "*.css": {
                    loaders: ["@tailwindcss/turbopack"],
                    as: "*.css",
                },
            },
        },
    };
}