<?php

function jsonResponse(array $payload, int $statusCode = 200): never
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function successResponse(
    mixed $data = null,
    string $message = 'OK',
    int $statusCode = 200,
    array $extra = []
): never {
    $body = [
        'status' => 'success',
        'message' => $message,
    ];

    if ($data !== null) {
        $body['data'] = $data;
    }

    foreach ($extra as $key => $value) {
        $body[$key] = $value;
    }

    jsonResponse($body, $statusCode);
}

function errorResponse(string $message, int $statusCode = 400, mixed $errors = null): never
{
    $body = [
        'status' => 'error',
        'message' => $message,
    ];

    if ($errors !== null) {
        $body['errors'] = $errors;
    }

    jsonResponse($body, $statusCode);
}

function getJsonInput(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $decoded = json_decode($raw, true);
    if (json_last_error() !== JSON_ERROR_NONE || !is_array($decoded)) {
        errorResponse('Format JSON tidak valid.', 400);
    }

    return $decoded;
}
