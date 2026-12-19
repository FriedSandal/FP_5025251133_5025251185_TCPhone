<?php

class AuthController
{
    private PDO $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function register(): never
    {
        $input = getJsonInput();
        $nama = trim((string)($input['nama'] ?? ''));
        $username = trim((string)($input['username'] ?? ''));
        $password = (string)($input['password'] ?? '');
        $alamat = trim((string)($input['alamat'] ?? ''));

        $errors = [];
        if ($nama === '' || strlen($nama) > 100) {
            $errors['nama'] = 'Nama wajib diisi (maksimal 100 karakter).';
        }
        if (!preg_match('/^[a-zA-Z0-9._-]{3,50}$/', $username)) {
            $errors['username'] = 'Username harus 3-50 karakter (huruf, angka, titik, garis bawah, atau strip).';
        }
        if (strlen($password) < 6 || strlen($password) > 72) {
            $errors['password'] = 'Password harus antara 6 hingga 72 byte.';
        }
        if ($alamat === '' || strlen($alamat) > 255) {
            $errors['alamat'] = 'Alamat wajib diisi (maksimal 255 karakter).';
        }

        if (!empty($errors)) {
            errorResponse('Validasi registrasi gagal.', 422, $errors);
        }

        $check = $this->db->prepare('SELECT id FROM users WHERE username = ? LIMIT 1');
        $check->execute([$username]);
        if ($check->fetch()) {
            errorResponse('Username sudah digunakan.', 409);
        }

        $hashed = password_hash($password, PASSWORD_BCRYPT);
        $role = 'pembeli';

        $stmt = $this->db->prepare(
            'INSERT INTO users (nama, username, password, alamat, role) VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->execute([$nama, $username, $hashed, $alamat, $role]);
        $userId = (int)$this->db->lastInsertId();

        successResponse([
            'id' => $userId,
            'nama' => $nama,
            'username' => $username,
            'alamat' => $alamat,
            'role' => $role,
        ], 'Registrasi berhasil.', 201);
    }

    public function login(): never
    {
        $input = getJsonInput();
        $username = trim((string)($input['username'] ?? ''));
        $password = (string)($input['password'] ?? '');

        if ($username === '' || $password === '') {
            errorResponse('Username dan password wajib diisi.', 422);
        }

        $stmt = $this->db->prepare(
            'SELECT id, nama, username, password, alamat, role FROM users WHERE username = ? LIMIT 1'
        );
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, (string)$user['password'])) {
            errorResponse('Username atau password salah.', 401);
        }

        if (password_needs_rehash((string)$user['password'], PASSWORD_BCRYPT)) {
            $newHash = password_hash($password, PASSWORD_BCRYPT);
            $upd = $this->db->prepare('UPDATE users SET password = ? WHERE id = ?');
            $upd->execute([$newHash, (int)$user['id']]);
        }

        $safeUser = [
            'id' => (int)$user['id'],
            'nama' => (string)$user['nama'],
            'username' => (string)$user['username'],
            'alamat' => (string)$user['alamat'],
            'role' => (string)$user['role'],
        ];

        $token = generateJwt([
            'sub' => $safeUser['id'],
            'username' => $safeUser['username'],
            'role' => $safeUser['role'],
        ]);

        successResponse(null, 'Login berhasil.', 200, [
            'token' => $token,
            'user' => $safeUser,
        ]);
    }

    public function me(): never
    {
        $claims = requireAuth();
        $stmt = $this->db->prepare(
            'SELECT id, nama, username, alamat, role, created_at FROM users WHERE id = ? LIMIT 1'
        );
        $stmt->execute([(int)$claims['sub']]);
        $user = $stmt->fetch();

        if (!$user) {
            errorResponse('Pengguna tidak ditemukan.', 404);
        }

        $user['id'] = (int)$user['id'];
        successResponse($user, 'Profil berhasil diambil.');
    }
}
