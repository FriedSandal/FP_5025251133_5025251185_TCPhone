FROM php:8.4-cli

# Pasang ekstensi MySQL PDO (pdo sudah bawaan di image resmi PHP)
RUN docker-php-ext-install pdo_mysql

# Pakai konfigurasi produksi resmi PHP
RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

WORKDIR /app
COPY . /app

# Wajib bind ke 0.0.0.0 dan membaca PORT dari Railway (fallback 8000 di lokal)
CMD ["sh", "-c", "php -S 0.0.0.0:${PORT:-8000} -t public router.php"]
