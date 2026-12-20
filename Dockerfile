FROM node:24-bookworm-slim AS frontend

WORKDIR /build
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM php:8.4-apache

RUN apt-get update \
    && apt-get install -y --no-install-recommends libzip-dev \
    && docker-php-ext-install pdo_mysql zip \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer

WORKDIR /var/www/html
COPY backend/ /var/www/backend/
COPY docker/apache.conf /etc/apache2/conf-enabled/edupath.conf
RUN a2enmod rewrite && apache2ctl configtest
COPY config/database.php /var/www/config/database.php
COPY public/db-test.php ./
COPY --from=frontend /build/dist/ ./
