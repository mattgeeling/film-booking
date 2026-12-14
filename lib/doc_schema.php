<?php

/**
 * Columns added for call sheet / risk assessment extras (Dec 2026): people's
 * phone and car reg, call sheet general notes and images, risk assessment
 * drone details and images, and a small settings table (the default Fuzzy
 * Duck kit). Added here the first time they're needed, so there's no SQL to
 * run by hand — db/migrate_018_doc_extras.sql has the same, for reference.
 */
function ensure_doc_schema(PDO $pdo): void
{
    static $done = false;
    if ($done) {
        return;
    }
    $done = true;

    $add = [
        'people' => [
            'phone' => 'VARCHAR(50) NULL',
            'car_reg' => 'VARCHAR(20) NULL',
        ],
        'call_sheets' => [
            'general_notes' => 'TEXT NULL',
            'images' => 'LONGTEXT NULL',
        ],
        'risk_assessments' => [
            'drone' => 'LONGTEXT NULL',
            'images' => 'LONGTEXT NULL',
        ],
    ];
    foreach ($add as $table => $columns) {
        $have = array_column($pdo->query("SHOW COLUMNS FROM `$table`")->fetchAll(), 'Field');
        foreach ($columns as $name => $type) {
            if (!in_array($name, $have, true)) {
                $pdo->exec("ALTER TABLE `$table` ADD COLUMN `$name` $type");
            }
        }
    }
    $pdo->exec('CREATE TABLE IF NOT EXISTS app_settings (
        setting_key VARCHAR(100) NOT NULL PRIMARY KEY,
        setting_value MEDIUMTEXT NULL,
        updated_by VARCHAR(255) NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB');
}

function app_setting(PDO $pdo, string $key)
{
    ensure_doc_schema($pdo);
    $stmt = $pdo->prepare('SELECT setting_value FROM app_settings WHERE setting_key = ?');
    $stmt->execute([$key]);
    $v = $stmt->fetchColumn();
    return $v === false || $v === null ? null : json_decode($v, true);
}

function app_setting_put(PDO $pdo, string $key, $value, string $by): void
{
    ensure_doc_schema($pdo);
    $stmt = $pdo->prepare('INSERT INTO app_settings (setting_key, setting_value, updated_by) VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_by = VALUES(updated_by)');
    $stmt->execute([$key, json_encode($value), $by]);
}

/**
 * Images attached to a document: [{src: data:image/jpeg;base64,…, caption}].
 * Only small embedded JPEG/PNG/WebP images (the page shrinks them before
 * saving); anything else is dropped.
 */
function clean_doc_images($images): array
{
    if (!is_array($images)) {
        return [];
    }
    $out = [];
    foreach (array_slice($images, 0, 20) as $img) {
        $src = is_array($img) ? (string) ($img['src'] ?? '') : '';
        if (!preg_match('#^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$#', $src) || strlen($src) > 3 * 1024 * 1024) {
            continue;
        }
        $out[] = ['src' => $src, 'caption' => mb_substr(trim((string) ($img['caption'] ?? '')), 0, 300)];
    }
    return $out;
}
