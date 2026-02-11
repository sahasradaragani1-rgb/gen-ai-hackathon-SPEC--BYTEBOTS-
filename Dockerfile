# BrandCraft Dockerfile
# Production-ready containerized deployment

# Stage 1: Base
FROM node:18-alpine AS base
WORKDIR /app

# Install dependencies for production
RUN apk add --no-cache \
    tini \
    curl

# Stage 2: Dependencies
FROM base AS dependencies
COPY package*.json ./
RUN npm ci --only=production --ignore-scripts

# Stage 3: Build (if needed for any build steps)
FROM dependencies AS build
COPY . .

# Stage 4: Production
FROM base AS production

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Copy dependencies
COPY --from=dependencies --chown=nodejs:nodejs /app/node_modules ./node_modules

# Copy application code
COPY --chown=nodejs:nodejs . .

# Create uploads directory
RUN mkdir -p uploads && chown nodejs:nodejs uploads

# Switch to non-root user
USER nodejs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/api/health || exit 1

# Use tini for proper signal handling
ENTRYPOINT ["/sbin/tini", "--"]

# Start application
CMD ["node", "server.js"]

# Labels
LABEL maintainer="BrandCraft Team"
LABEL version="1.0.0"
LABEL description="AI-Powered Branding Automation Platform"
