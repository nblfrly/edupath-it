FROM php:8.4-apache

RUN docker-php-ext-install pdo_mysql

WORKDIR /var/www/html
COPY config/database.php /var/www/config/database.php
COPY index.html style.css script.js public/db-test.php ./
