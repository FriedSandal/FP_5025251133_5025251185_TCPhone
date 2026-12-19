<?php
$dbUrl = getenv('MYSQL_URL') ?: '';
$parsed = $dbUrl ? parse_url($dbUrl) : [];

return [
    'db' => [
        'host' => getenv('MYSQLHOST') ?: ($parsed['host'] ?? '127.0.0.1'),
        'port' => getenv('MYSQLPORT') ?: (string)($parsed['port'] ?? '3306'),
        'name' => getenv('MYSQLDATABASE') ?: ltrim($parsed['path'] ?? '/tcphone', '/'),
        'user' => getenv('MYSQLUSER') ?: ($parsed['user'] ?? 'root'),
        'pass' => getenv('MYSQLPASSWORD') ?: ($parsed['pass'] ?? ''),
    ],
    'jwt_secret' => getenv('JWT_SECRET') ?: 'ganti-secret-lokal-kamu',
    'allowed_origins' => array_filter(array_map(
        'trim',
        explode(',', getenv('ALLOWED_ORIGINS') ?: 'http://localhost:5173')
    )),
];
