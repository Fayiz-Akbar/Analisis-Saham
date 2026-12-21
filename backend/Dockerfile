# Production Dockerfile — InvestPedia Backend (Node.js 20 ESM + Python 3 yfinance + Prisma 5)
FROM node:20-slim

# Install Python 3, venv, dan OpenSSL (dibutuhkan Prisma query engine di Debian slim)
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-venv \
    python3-pip \
    openssl \
    ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Isolasi dependensi Python (yfinance & pandas) pada virtual environment
RUN python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
ENV PYTHON_BIN="/opt/venv/bin/python"

WORKDIR /app

# Install dependensi Python terlebih dahulu agar layer build ter-cache
COPY requirements.txt ./
RUN pip install --no-cache-dir --upgrade pip \
  && pip install --no-cache-dir -r requirements.txt

# Install dependensi Node.js sesuai package-lock (termasuk Prisma CLI 5.22.0) + generate Prisma Client via postinstall
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci && ./node_modules/.bin/prisma generate

# Salin source code backend
COPY src ./src

# Jalankan sebagai non-root user
RUN chown -R node:node /app
USER node

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

# Terapkan migrasi Prisma forward-only secara aman sebelum menyalakan server Express
CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && node src/server.js"]
