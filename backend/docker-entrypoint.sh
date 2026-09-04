#!/bin/sh
set -e

echo "Waiting for MySQL..."
until php artisan db:show --database=mysql >/dev/null 2>&1; do
  sleep 2
done

echo "Running migrations and seeders..."
php artisan migrate --force
php artisan db:seed --force

exec php artisan serve --host=0.0.0.0 --port=8000
