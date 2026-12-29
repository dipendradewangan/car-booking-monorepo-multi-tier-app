# Stage 1: Build the Express.js application.
FROM node:26-bookworm-slim AS builder

# Install the same pnpm version used by the monorepo.
RUN npm install -g pnpm@12.26.0

# Set the working directory inside the container.
WORKDIR /app

# Copy workspace configuration and dependency lockfile.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Copy the API package manifest.
COPY apps/api/package.json ./apps/api/package.json

# Install API dependencies, including build-time dependencies.
RUN pnpm --filter api install --frozen-lockfile

# Copy the API source code and TypeScript configuration.
COPY apps/api ./apps/api

# Compile TypeScript into JavaScript.
RUN pnpm --filter api build


# Stage 2: Create the runtime image.
FROM node:26-bookworm-slim AS runner

# Install pnpm for production dependency installation.
RUN npm install -g pnpm@12.26.0

# Set the container working directory.
WORKDIR /app

# Configure the application for production execution.
ENV NODE_ENV=production

# Copy workspace configuration and dependency lockfile.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Copy the API package manifest.
COPY apps/api/package.json ./apps/api/package.json

# Install only production dependencies.
RUN pnpm --filter api install --prod --frozen-lockfile

# Copy compiled JavaScript from the builder stage.
COPY --from=builder /app/apps/api/build ./apps/api/build

# Set the API application working directory.
WORKDIR /app/apps/api

# Run the application as a non-root user for better security.
USER node

# Document the application listening port.
EXPOSE 4000

# Start the compiled Express.js application.
CMD ["node", "build/server.js"]