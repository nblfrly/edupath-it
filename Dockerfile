FROM node:24-bookworm-slim AS frontend

WORKDIR /build
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM php:8.4-apache

RUN docker-php-ext-install pdo_mysql

WORKDIR /var/www/html
COPY backend/ /var/www/backend/
COPY docker/apache.conf /etc/apache2/conf-enabled/edupath.conf
RUN a2enmod rewrite && apache2ctl configtest
COPY config/database.php /var/www/config/database.php
COPY public/db-test.php ./
COPY --from=frontend /build/dist/ ./
