FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY db ./db
COPY server ./server
COPY src/blog/posts.js ./src/blog/posts.js
COPY --from=build /app/dist ./dist
RUN mkdir -p uploads
EXPOSE 3001
CMD ["node", "server/index.js"]
