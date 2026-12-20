FROM php:8.3-apache

# Dependencias del sistema y extensiones PHP (pdo_sqlite ya viene incluida en la imagen)
RUN apt-get update \
 && apt-get install -y --no-install-recommends git unzip libzip-dev \
 && docker-php-ext-install zip \
 && rm -rf /var/lib/apt/lists/*

# Apache apuntando a public/ de Laravel
RUN a2enmod rewrite \
 && sed -ri 's!/var/www/html!/var/www/app/public!g' /etc/apache2/sites-available/000-default.conf \
 && printf '<Directory /var/www/app/public>\n    AllowOverride All\n    Require all granted\n</Directory>\n' > /etc/apache2/conf-available/laravel.conf \
 && a2enconf laravel

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /var/www/app

# 1) Base de Laravel 11 + librería JWT
RUN composer create-project --no-scripts --no-interaction --prefer-dist laravel/laravel:^11.0 . \
 && composer require --no-scripts --no-interaction php-open-source-saver/jwt-auth:^2.0

# 2) Código propio del proyecto (modelos, controladores, rutas, migraciones, front-end...)
COPY src/ /tmp/src/
COPY .env.example .env.example
RUN cp -a /tmp/src/. . && rm -rf /tmp/src \
 && composer dump-autoload --optimize --no-interaction \
 && php artisan vendor:publish --provider="PHPOpenSourceSaver\JWTAuth\Providers\LaravelServiceProvider" --no-interaction \
 && mkdir -p public/uploads

COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 80
ENTRYPOINT ["entrypoint.sh"]
CMD ["apache2-foreground"]
