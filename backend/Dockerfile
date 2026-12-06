# JenyAI Mastra backend — node:22-slim (glibc, DuckDB native bindings need it)
FROM node:22-slim AS base
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@latest --activate
ENV PNPM_HOME=/root/.local/share/pnpm
ENV PATH=$PNPM_HOME:$PATH

FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY tsconfig.json ./
COPY src ./src
# Produces .mastra/output (start: node .mastra/output/index.mjs)
RUN pnpm build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.mastra ./.mastra
COPY --from=build /app/package.json ./package.json
RUN mkdir -p /app/data
EXPOSE 4111
CMD ["node", ".mastra/output/index.mjs"]
