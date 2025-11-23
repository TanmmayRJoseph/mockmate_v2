# Stage 1: Build
FROM node:16 as build

# Set working directory
WORKDIR /app

# Copy package.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Build frontend
RUN npm run dev

# Stage 2: Deploy
FROM nginx:1.21.5-alpine as deploy

# Set working directory
WORKDIR /usr/share/nginx/html

# Copy build result
COPY --from=build /app/out ./ 

# Expose port
EXPOSE 80

# Start nginx server
CMD ["nginx", "-g", "daemon off;"]
