FROM node:22-alpine

WORKDIR /app

# Install server dependencies
COPY server/package.json server/package-lock.json* ./
RUN npm install --production

# Copy server code
COPY server/index.js ./

# Copy built frontend
COPY client/dist ./client/dist

# Create uploads directory
RUN mkdir -p uploads

EXPOSE 3000

CMD ["node", "index.js"]
