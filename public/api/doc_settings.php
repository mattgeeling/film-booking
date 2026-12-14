<?php

// Shared settings for documents: the default Fuzzy Duck kit (first equipment
// line on call sheets for bookings on Fuzzy Duck kit) and remembered drone
// pilot details (by pilot) for drone risk assessments.
//   GET                                   both
//   POST {default_fd_kit: {supplier, items}}
//   POST {drone_pilot: {pilot, operator_id, operator_expiry, flyer_id, flyer_expiry, kit}}

require_once __DIR__ . '/../../lib/bootstrap.php';
require_once __DIR__ . '/../../lib/doc_schema.php';

$pdo = db();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    require_login();
    json_ok([
        'default_fd_kit' => app_setting($pdo, 'default_fd_kit'),
        'drone_pilots' => app_setting($pdo, 'drone_pilots') ?: (object) [],
    ]);
}

$userEmail = require_editor();
$body = json_body();

if (is_array($body['default_fd_kit'] ?? null)) {
    $kit = [
        'supplier' => mb_substr(trim((string) ($body['default_fd_kit']['supplier'] ?? 'Fuzzy Duck')), 0, 100) ?: 'Fuzzy Duck',
        'items' => mb_substr(trim((string) ($body['default_fd_kit']['items'] ?? '')), 0, 5000),
    ];
    if ($kit['items'] === '') {
        json_error('The Fuzzy Duck line has no equipment listed');
    }
    app_setting_put($pdo, 'default_fd_kit', $kit, $userEmail);
    json_ok(['default_fd_kit' => $kit]);
}

if (is_array($body['drone_pilot'] ?? null)) {
    $d = $body['drone_pilot'];
    $t = fn($k, $n = 200) => mb_substr(trim((string) ($d[$k] ?? '')), 0, $n);
    $pilot = $t('pilot');
    if ($pilot === '') {
        json_error('Fill in the drone operator / pilot first');
    }
    $pilots = app_setting($pdo, 'drone_pilots') ?: [];
    $pilots[$pilot] = [
        'pilot' => $pilot,
        'operator_id' => $t('operator_id', 60),
        'operator_expiry' => $t('operator_expiry', 10),
        'flyer_id' => $t('flyer_id', 60),
        'flyer_expiry' => $t('flyer_expiry', 10),
        'kit' => $t('kit'),
    ];
    app_setting_put($pdo, 'drone_pilots', $pilots, $userEmail);
    json_ok(['drone_pilots' => $pilots]);
}

json_error('Nothing to save');
