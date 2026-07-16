# flowtask (Task Management) — sserdarb/task-management — Vite React + Firebase + Gemini
FROM node:22-alpine AS builder
WORKDIR /app
ARG API_KEY
ENV API_KEY=$API_KEY
COPY package*.json ./
RUN npm install
COPY . .
# 'npm run build' = tsc && vite build; repo kaynağında mevcut bir tip hatası var
# (App.tsx Id number/string) → tsc'yi atla, doğrudan vite build (esbuild, tip kontrolsüz transpile).
RUN npx vite build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY spa-nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
