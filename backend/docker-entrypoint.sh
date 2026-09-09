#!/bin/sh
set -e

echo "Waiting for MySQL..."

until php -r "
try {
    new PDO(
        'mysql:host=' . getenv('DB_HOST') . ';port=' . getenv('DB_PORT') . ';dbname=' . getenv('DB_DATABASE'),
        getenv('DB_USERNAME'),
        getenv('DB_PASSWORD')
    );
    exit(0);
} catch (Exception \$e) {
    exit(1);
}
"; do
    echo "MySQL is unavailable - waiting..."
    sleep 2
done

echo "MySQL is ready."

php artisan optimize:clear

echo "Starting Laravel server..."

exec php artisan serve --host=0.0.0.0 --port=8000