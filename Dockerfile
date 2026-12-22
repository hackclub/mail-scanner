# syntax=docker/dockerfile:1
FROM dhi.io/bun:1-debian13-dev AS builder
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM dhi.io/bun:1-debian13 AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.ts ./
USER 65532:65532
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD ["bun", "-e", "const r = await fetch('http://127.0.0.1:3000/up'); process.exit(r.ok ? 0 : 1)"]
CMD ["bun", "server.ts"]
