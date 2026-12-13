FROM node:24-alpine AS builder

WORKDIR /app
RUN chown node:node /app
USER node

COPY --chown=node:node package.json package-lock.json .kysely-codegenrc.json nest-cli.json ./
RUN --mount=type=cache,target=/home/node/.npm,uid=1000,gid=1000 \
    npm ci

RUN npm install

COPY --chown=node:node . .

RUN npm run build

FROM node:24-alpine AS production

WORKDIR /app
RUN chown node:node /app
USER node
ENV NODE_ENV=production

COPY --chown=node:node package.json package-lock.json ./
RUN --mount=type=cache,target=/home/node/.npm,uid=1000,gid=1000 \
    npm ci --omit=dev
COPY --from=builder --chown=node:node /app/dist ./dist

EXPOSE 4000
CMD ["node", "dist/main"]