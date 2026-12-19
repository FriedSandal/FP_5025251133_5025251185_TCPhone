<?php
$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$file = __DIR__ . '/public' . $uri;

// Sajikan file statis di dalam public/ jika ada
if ($uri !== '/' && is_file($file)) {
    return false;
}

// Semua request API diteruskan ke entry point
require __DIR__ . '/public/index.php';
