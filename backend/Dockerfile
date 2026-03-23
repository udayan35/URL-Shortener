FROM node:20-alpine AS base
WORKDIR /app

# ── Stage 1: install production deps only ────────────────────────────────────
FROM base AS deps
COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force

# ── Stage 2: lean production image ───────────────────────────────────────────
FROM base AS runner
ENV NODE_ENV=production

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && adduser -S nodeuser -u 1001

# Copy node_modules from deps stage (root-owned is fine here)
COPY --from=deps /app/node_modules ./node_modules

# Copy application source (still as root so COPY works, then chown)
COPY . .
RUN chown -R nodeuser:nodejs /app

# Switch to non-root user for runtime
USER nodeuser

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/health || exit 1

CMD ["node", "src/server.js"]
