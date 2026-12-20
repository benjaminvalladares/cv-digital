#!/bin/sh
set -e
cd /var/www/app

# Primera ejecución: crea .env con APP_KEY y JWT_SECRET propios (no se publican en GitHub)
if [ ! -f .env ]; then
  cp .env.example .env
  php artisan key:generate --force
  php artisan jwt:secret --force
fi

# Base de datos SQLite en volumen persistente (/data)
mkdir -p /data public/uploads
touch /data/database.sqlite

php artisan migrate --force
php artisan db:seed --force

chown -R www-data:www-data /data storage bootstrap/cache public/uploads
exec "$@"
