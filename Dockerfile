FROM node:lts-alpine

WORKDIR /app

COPY package.json yarn.lock ./

# RUN npm i -g yarn

RUN yarn install

COPY . .

RUN yarn build

EXPOSE 3000

CMD ["yarn", "preview","--port", "3000", "--host"]