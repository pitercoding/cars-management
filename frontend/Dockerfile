# Dockerfile for the Angular frontend (local Docker Compose stack)

# ---------- Stage 1: build ----------
FROM node:22-alpine AS build
WORKDIR /app

# Install dependencies first so this layer is cached until the lockfile changes
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# The development configuration points the app to http://localhost:8080
# (src/environments/environment.development.ts). The browser calls the API at
# that address, which Docker Compose publishes on the host.
RUN npx ng build --configuration development

# ---------- Stage 2: serve ----------
# Unprivileged nginx: runs as a non-root user and listens on 8080
FROM nginxinc/nginx-unprivileged:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html

EXPOSE 8080

# 127.0.0.1 instead of localhost: inside the container localhost resolves to IPv6
# first, and nginx listens on IPv4 only.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
