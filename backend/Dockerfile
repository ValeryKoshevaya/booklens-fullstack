
FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install --production

COPY server.js ./server.js
COPY ecosystem.config.cjs ./ecosystem.config.cjs
COPY .env.example ./.env.example

EXPOSE 4000

CMD ["node", "server.js"]
