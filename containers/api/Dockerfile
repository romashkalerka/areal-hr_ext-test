FROM node:22-alpine AS build
WORKDIR /app
COPY api/package*.json ./
ENV NODE_OPTIONS="--max-old-space-size=450"
RUN npm install
COPY api .
RUN npm run build

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY api/package*.json ./
RUN npm install --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY --from=build /app/migrations ./migrations
EXPOSE 3000
CMD ["sh", "-c", "./node_modules/.bin/node-pg-migrate -m migrations -d \"$DATABASE_URL\" up || true; sleep 2; node dist/main.js"]
