FROM node:20-alpine3.20

# Update system packages and install security patches
RUN apk update && apk upgrade && \
    apk add --no-cache openssl=3.3.5-r0 && \
    rm -rf /var/cache/apk/*

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Copy default sites configuration
COPY data/ ./data/

# Ensure data directory and files have correct structure
RUN mkdir -p data && \
    touch data/sites.json && \
    chown -R nodejs:nodejs data

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

# Change ownership of app directory (including data)
RUN chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 3000

CMD ["npm", "start"]