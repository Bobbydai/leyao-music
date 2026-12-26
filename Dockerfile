# 乐尧的音乐小屋 · SoTA Lab 统一前端镜像（多阶段构建 + 非 root Nginx UID 101 + /healthz /readyz）
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN set -eu; \
    installed=0; \
    for reg in \
        https://registry.npmmirror.com \
        https://mirrors.cloud.tencent.com/npm/ \
        https://registry.npmjs.org; do \
        echo "[npm] trying $reg"; \
        if npm ci --registry="$reg" --fetch-timeout=30000 --fetch-retries=2; then \
            installed=1; \
            break; \
        fi; \
    done; \
    [ "$installed" -eq 1 ]

COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
RUN printf 'server {\n  listen 8080;\n  root /usr/share/nginx/html;\n  index index.html;\n  location = /healthz { return 200 "ok"; add_header Content-Type text/plain; }\n  location = /readyz  { return 200 "ok"; add_header Content-Type text/plain; }\n  location / { try_files $uri $uri/ /index.html; }\n}\n' > /etc/nginx/conf.d/default.conf
EXPOSE 8080
