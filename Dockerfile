FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY tsconfig.json ./
COPY src ./src
COPY data ./data
RUN npm install --no-save typescript @types/node && npx tsc && npm prune --omit=dev
ENTRYPOINT ["node", "dist/index.js"]
