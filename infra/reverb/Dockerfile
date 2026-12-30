# Laravel Rust's own WebSocket server is for local development only (docs/adr/0004),
# so live updates use the PHP version of Reverb. Versions are fixed by composer.lock.
FROM composer:2 AS build
WORKDIR /app
RUN composer create-project laravel/laravel . "13.11.0" --no-interaction --no-scripts --no-install --prefer-dist
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --no-scripts --prefer-dist --ignore-platform-reqs --optimize-autoloader

FROM php:8.4-cli
RUN docker-php-ext-install pcntl sockets
WORKDIR /app
COPY --from=build /app /app
RUN php artisan package:discover && php artisan vendor:publish --tag=reverb-config
USER www-data
ENV APP_ENV=production CACHE_STORE=array SESSION_DRIVER=array QUEUE_CONNECTION=sync LOG_CHANNEL=stderr
CMD ["php", "artisan", "reverb:start", "--host=0.0.0.0", "--port=8080"]
