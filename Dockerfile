FROM node:24-bookworm-slim AS build

ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install -g pnpm@11.28.5

WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM nginx:1.27-alpine
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 80
