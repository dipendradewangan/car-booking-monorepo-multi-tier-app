# Stage 1: Build the Next.js application.
FROM node:26-bookworm-slim AS builder

# Install the pnpm version used by the monorepo.
RUN npm install -g pnpm@12.26.0

# Set the working directory inside the container.
WORKDIR /app

# Disable Next.js anonymous telemetry during the build.
ENV NEXT_TELEMETRY_DISABLED=1

# Copy workspace configuration and dependency lockfile.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Copy the Next.js package manifest.
COPY apps/web/package.json ./apps/web/package.json

# Install dependencies required to build the web application.
RUN pnpm --filter web install --frozen-lockfile

# Copy the Next.js application source code.
COPY apps/web ./apps/web

# Generate the production build and standalone server.
RUN pnpm --filter web build


# Stage 2: Create a lightweight runtime image.
FROM node:26-bookworm-slim AS runner

# Set the runtime working directory.
WORKDIR /app

# Configure the production server.
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Copy the standalone server and traced dependencies.
COPY --from=builder --chown=node:node /app/apps/web/build/standalone ./

# Copy public assets required by the application.
COPY --from=builder --chown=node:node /app/apps/web/public ./apps/web/public

# Copy generated JavaScript, CSS and other static assets.
COPY --from=builder --chown=node:node /app/apps/web/build/static ./apps/web/build/static

# Run the application as a non-root user.
USER node

# Document the Next.js server port.
EXPOSE 3000

# Start the generated standalone server.
CMD ["node", "apps/web/server.js"]