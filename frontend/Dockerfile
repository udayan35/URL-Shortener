# ── Stage 1: build with Vite ─────────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

# Accept build-time env vars (Vite bakes these into the bundle)
ARG VITE_API_URL=http://localhost/api
ARG VITE_BASE_URL=http://localhost
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_BASE_URL=$VITE_BASE_URL

# Install deps first (layer cache — only re-runs when package.json changes)
COPY package.json ./
RUN npm install

# Copy source and build
COPY . .
RUN npm run build

# ── Stage 2: serve with Nginx ─────────────────────────────────────────────────
FROM nginx:1.25-alpine AS runner

# Copy Vite output (dist/) into nginx html root
COPY --from=builder /app/dist /usr/share/nginx/html

# Overwrite default nginx config with SPA-aware config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
