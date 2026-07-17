# flowtask (Task Management) — sserdarb/task-management
# Vite React SPA + own Express/MongoDB backend (Firebase removed; see
# services/shim-* + server/index.js). Single stage: build the SPA, then run the
# Express server which serves dist/ + the REST API.
FROM node:22-alpine
WORKDIR /app
ARG API_KEY
ENV API_KEY=$API_KEY
COPY package*.json ./
RUN npm install
COPY . .
# Firebase is aliased away in vite.config.ts; esbuild transpiles TS without
# type-error-blocking the build.
RUN npx vite build
EXPOSE 8090
CMD ["node", "server/index.js"]
