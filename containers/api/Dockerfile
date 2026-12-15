FROM node:22-alpine AS build
WORKDIR /app
COPY api/package*.json ./
RUN npm install
COPY api/ ./
RUN npm run build
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package*.json ./
RUN npm install --omit=dev
COPY --from=build /app/dist ./dist
COPY --from=build /app/migrations ./migrations
COPY --from=build /app/.pgmigraterc.json ./.pgmigraterc.json
EXPOSE 3000
CMD ["node","dist/main.js"]
