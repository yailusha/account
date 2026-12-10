FROM node:20-bookworm-slim

WORKDIR /app

RUN corepack prepare yarn@1.22.22 --activate

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .
RUN yarn build

CMD ["node", "dist/main.js"]
