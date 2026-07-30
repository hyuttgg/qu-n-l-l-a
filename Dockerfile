# Multistage Dockerfile for Render.com Cloud Deployment (Debian 12 Bookworm for GLIBC 2.36)
FROM node:20-bookworm

# Install Python 3 & OpenCV System Dependencies
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    libgl1-mesa-glx \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy repository source code
COPY . .

# Build React Frontend
RUN cd frontend && npm install && npm run build

# Build Node.js TypeScript Backend
RUN cd backend && npm install && npm run build

# Install Python AI Service dependencies
RUN cd ai-service && pip3 install --break-system-packages opencv-python-headless numpy "python-socketio[client]" requests

# Expose Render Default Port
EXPOSE 5000

ENV PORT=5000
ENV NODE_ENV=production

# Start script: Run AI Service in background and start Node.js server
CMD ["bash", "-c", "cd ai-service && python3 socket_client.py & cd backend && npm start"]
