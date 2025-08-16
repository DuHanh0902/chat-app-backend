FROM node:20

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Tạo thư mục uploads để Multer ghi file
RUN mkdir -p uploads

EXPOSE 3000

CMD ["npm", "start"]