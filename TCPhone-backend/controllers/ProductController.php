<?php

class ProductController
{
    private PDO $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function index(): never
    {
        $conditions = [];
        $params = [];

        if (!empty($_GET['merk']) && $_GET['merk'] !== 'ALL') {
            $conditions[] = 'merk = ?';
            $params[] = trim((string)$_GET['merk']);
        }
        if (!empty($_GET['warna']) && $_GET['warna'] !== 'ALL') {
            $conditions[] = 'warna = ?';
            $params[] = trim((string)$_GET['warna']);
        }
        if (isset($_GET['min_harga']) && is_numeric($_GET['min_harga'])) {
            $conditions[] = 'harga >= ?';
            $params[] = max(0, (int)$_GET['min_harga']);
        }
        if (isset($_GET['max_harga']) && is_numeric($_GET['max_harga'])) {
            $conditions[] = 'harga <= ?';
            $params[] = max(0, (int)$_GET['max_harga']);
        }
        if (!empty($_GET['search'])) {
            $keyword = '%' . trim((string)$_GET['search']) . '%';
            $conditions[] = '(merk LIKE ? OR tipe LIKE ? OR warna LIKE ?)';
            $params[] = $keyword;
            $params[] = $keyword;
            $params[] = $keyword;
        }

        $sql = 'SELECT id, merk, warna, tipe, harga, spesifikasi, stok, gambar, created_at, updated_at FROM products';
        if (!empty($conditions)) {
            $sql .= ' WHERE ' . implode(' AND ', $conditions);
        }
        $sql .= ' ORDER BY id ASC';

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        $products = array_map(fn(array $row): array => $this->formatProduct($row), $rows);
        successResponse($products, 'Daftar produk berhasil diambil.');
    }

    public function show(int $id): never
    {
        $row = $this->findById($id);
        if (!$row) {
            errorResponse('Produk tidak ditemukan.', 404);
        }

        successResponse($this->formatProduct($row), 'Detail produk berhasil diambil.');
    }

    public function store(): never
    {
        requireAdmin();
        $input = getJsonInput();

        $merk = trim((string)($input['merk'] ?? ''));
        $tipe = trim((string)($input['tipe'] ?? ''));
        $warna = trim((string)($input['warna'] ?? ''));
        $hargaRaw = $input['harga'] ?? 0;
        $stokRaw = $input['stok'] ?? 0;
        $gambar = trim((string)($input['gambar'] ?? ''));

        $errors = $this->validateProductFields($merk, $tipe, $warna, $hargaRaw, $stokRaw, $gambar);
        if (!empty($errors)) {
            errorResponse('Validasi produk gagal.', 422, $errors);
        }

        $spec = $this->extractSpecification($input, []);
        $specJson = !empty($spec)
            ? json_encode($spec, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
            : null;

        $stmt = $this->db->prepare(
            'INSERT INTO products (merk, warna, tipe, harga, spesifikasi, stok, gambar)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $merk,
            $warna,
            $tipe,
            (int)$hargaRaw,
            $specJson,
            (int)$stokRaw,
            $gambar !== '' ? $gambar : null,
        ]);

        $newId = (int)$this->db->lastInsertId();
        $created = $this->findById($newId);

        successResponse($this->formatProduct($created), 'Produk berhasil ditambahkan.', 201);
    }

    public function update(int $id): never
    {
        requireAdmin();
        $existing = $this->findById($id);
        if (!$existing) {
            errorResponse('Produk tidak ditemukan.', 404);
        }

        $input = getJsonInput();

        $merk = array_key_exists('merk', $input) ? trim((string)$input['merk']) : (string)$existing['merk'];
        $tipe = array_key_exists('tipe', $input) ? trim((string)$input['tipe']) : (string)$existing['tipe'];
        $warna = array_key_exists('warna', $input) ? trim((string)$input['warna']) : (string)$existing['warna'];
        $hargaRaw = array_key_exists('harga', $input) ? $input['harga'] : $existing['harga'];
        $stokRaw = array_key_exists('stok', $input) ? $input['stok'] : $existing['stok'];
        $gambar = array_key_exists('gambar', $input)
            ? trim((string)$input['gambar'])
            : (string)($existing['gambar'] ?? '');

        $errors = $this->validateProductFields($merk, $tipe, $warna, $hargaRaw, $stokRaw, $gambar);
        if (!empty($errors)) {
            errorResponse('Validasi produk gagal.', 422, $errors);
        }

        $existingSpec = $this->decodeSpec($existing['spesifikasi']);
        $spec = $this->extractSpecification($input, $existingSpec);
        $specJson = !empty($spec)
            ? json_encode($spec, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
            : null;

        $stmt = $this->db->prepare(
            'UPDATE products
             SET merk = ?, warna = ?, tipe = ?, harga = ?, spesifikasi = ?, stok = ?, gambar = ?
             WHERE id = ?'
        );
        $stmt->execute([
            $merk,
            $warna,
            $tipe,
            (int)$hargaRaw,
            $specJson,
            (int)$stokRaw,
            $gambar !== '' ? $gambar : null,
            $id,
        ]);

        $updated = $this->findById($id);
        successResponse($this->formatProduct($updated), 'Produk berhasil diperbarui.');
    }

    public function destroy(int $id): never
    {
        requireAdmin();
        $stmt = $this->db->prepare('DELETE FROM products WHERE id = ?');
        $stmt->execute([$id]);

        if ($stmt->rowCount() === 0) {
            errorResponse('Produk tidak ditemukan.', 404);
        }

        successResponse(['id' => $id], 'Produk berhasil dihapus.');
    }

    private function findById(int $id): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT id, merk, warna, tipe, harga, spesifikasi, stok, gambar, created_at, updated_at
             FROM products WHERE id = ? LIMIT 1'
        );
        $stmt->execute([$id]);
        $row = $stmt->fetch();

        return $row ?: null;
    }

    private function validateProductFields(
        string $merk,
        string $tipe,
        string $warna,
        mixed $hargaRaw,
        mixed $stokRaw,
        string $gambar
    ): array {
        $errors = [];

        if ($merk === '' || strlen($merk) > 60) {
            $errors['merk'] = 'Merk wajib diisi (maksimal 60 karakter).';
        }
        if ($tipe === '' || strlen($tipe) > 120) {
            $errors['tipe'] = 'Tipe wajib diisi (maksimal 120 karakter).';
        }
        if ($warna === '' || strlen($warna) > 50) {
            $errors['warna'] = 'Warna wajib diisi (maksimal 50 karakter).';
        }
        if (!is_numeric($hargaRaw) || (float)$hargaRaw < 0) {
            $errors['harga'] = 'Harga harus berupa angka >= 0.';
        }
        if (!is_numeric($stokRaw) || (int)$stokRaw < 0 || floor((float)$stokRaw) != (float)$stokRaw) {
            $errors['stok'] = 'Stok harus berupa bilangan bulat >= 0.';
        }
        if ($gambar !== '') {
            if (strlen($gambar) > 255) {
                $errors['gambar'] = 'Path/URL gambar maksimal 255 karakter.';
            } elseif (
                !str_starts_with($gambar, '/') &&
                !preg_match('#^https?://#i', $gambar)
            ) {
                $errors['gambar'] = 'Gambar harus berupa path relatif (/images/...) atau URL http(s).';
            }
        }

        return $errors;
    }

    private function decodeSpec(mixed $raw): array
    {
        if (is_array($raw)) {
            return $raw;
        }
        if (is_string($raw) && trim($raw) !== '') {
            $decoded = json_decode($raw, true);
            return is_array($decoded) ? $decoded : [];
        }

        return [];
    }

    private function extractSpecification(array $input, array $base): array
    {
        $spec = $base;

        if (array_key_exists('spesifikasi', $input)) {
            $incoming = $input['spesifikasi'];
            if (is_array($incoming)) {
                $spec = $incoming;
            } elseif (is_string($incoming) && trim($incoming) !== '') {
                $decoded = json_decode($incoming, true);
                if (is_array($decoded)) {
                    $spec = $decoded;
                }
            }
        }

        if (array_key_exists('desc', $input)) {
            $spec['desc'] = trim((string)$input['desc']);
        }
        if (array_key_exists('storage', $input) && is_array($input['storage'])) {
            $spec['storage'] = array_values(array_filter(array_map('strval', $input['storage'])));
        }
        if (array_key_exists('colors', $input) && is_array($input['colors'])) {
            $spec['colors'] = array_values(array_filter(array_map('strval', $input['colors'])));
        }

        return $spec;
    }

    private function formatProduct(array $row): array
    {
        $spec = $this->decodeSpec($row['spesifikasi'] ?? null);

        $formatted = [
            'id' => (int)$row['id'],
            'merk' => (string)$row['merk'],
            'warna' => (string)$row['warna'],
            'tipe' => (string)$row['tipe'],
            'harga' => (int)$row['harga'],
            'stok' => (int)$row['stok'],
            'gambar' => (string)($row['gambar'] ?? ''),
            'spesifikasi' => $spec,
        ];

        // Hanya sertakan desc/storage/colors di top-level jika ada isi agar fallback DetailProduk.jsx tetap rapi
        if (!empty($spec['desc']) && is_string($spec['desc'])) {
            $formatted['desc'] = $spec['desc'];
        }
        if (!empty($spec['storage']) && is_array($spec['storage'])) {
            $formatted['storage'] = array_values($spec['storage']);
        }
        if (!empty($spec['colors']) && is_array($spec['colors'])) {
            $formatted['colors'] = array_values($spec['colors']);
        }

        return $formatted;
    }
}
