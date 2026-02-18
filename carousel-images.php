<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$root = __DIR__;
$allowedExt = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
$excludedDirs = ['.git', 'node_modules', 'vendor'];
$images = [];

$iterator = new RecursiveIteratorIterator(
    new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS)
);

foreach ($iterator as $fileInfo) {
    if (!$fileInfo->isFile()) {
        continue;
    }

    $fullPath = $fileInfo->getPathname();
    $normalizedPath = str_replace('\\', '/', $fullPath);

    $isExcluded = false;
    foreach ($excludedDirs as $excludedDir) {
        if (strpos($normalizedPath, '/' . $excludedDir . '/') !== false) {
            $isExcluded = true;
            break;
        }
    }

    if ($isExcluded) {
        continue;
    }

    $ext = strtolower(pathinfo($normalizedPath, PATHINFO_EXTENSION));
    if (!in_array($ext, $allowedExt, true)) {
        continue;
    }

    $relativePath = ltrim(str_replace(str_replace('\\', '/', $root), '', $normalizedPath), '/');
    $pathParts = array_map('rawurlencode', explode('/', $relativePath));
    $images[] = implode('/', $pathParts);
}

natcasesort($images);
$images = array_values(array_unique($images));

echo json_encode(['images' => $images], JSON_UNESCAPED_SLASHES);

