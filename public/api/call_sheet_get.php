<?php

require_once __DIR__ . '/../../lib/bootstrap.php';
require_once __DIR__ . '/../../lib/doc_schema.php';

require_login();
ensure_doc_schema(db());

$bookingId = (int) ($_GET['booking_id'] ?? 0);
if ($bookingId <= 0) {
    json_error('Missing or invalid booking_id');
}

$pdo = db();

$bookingStmt = $pdo->prepare('SELECT * FROM bookings WHERE id = ?');
$bookingStmt->execute([$bookingId]);
$booking = $bookingStmt->fetch();
if (!$booking) {
    json_error('Booking not found', 404);
}

$sheetStmt = $pdo->prepare('SELECT *, UNIX_TIMESTAMP(updated_at) AS updated_ts FROM call_sheets WHERE booking_id = ?');
$sheetStmt->execute([$bookingId]);
$sheet = $sheetStmt->fetch();

$attendeeStmt = $pdo->prepare(
    'SELECT p.id, p.name, p.role, p.email, p.phone, p.car_reg
     FROM booking_people bp JOIN people p ON p.id = bp.person_id
     WHERE bp.booking_id = ?
     ORDER BY p.name ASC'
);
$attendeeStmt->execute([$bookingId]);
$attendees = $attendeeStmt->fetchAll();

// Standalone documents have no real attendees to prefill from — fall back
// to the full active people list as a starting point to edit down from.
if (!$attendees && (int) $booking['is_standalone_doc'] === 1) {
    $peopleStmt = $pdo->query('SELECT id, name, role, email, phone, car_reg FROM people WHERE active = 1 AND is_main_shooter = 1 ORDER BY name ASC');
    $attendees = $peopleStmt->fetchAll();
}

$callTime = substr((string) $booking['start_datetime'], 11, 5);

if ($sheet) {
    $productionCrew = $sheet['production_crew'] ? json_decode($sheet['production_crew'], true) : null;
    $clientContacts = $sheet['client_contacts'] ? json_decode($sheet['client_contacts'], true) : [];
    $equipment = $sheet['equipment'] ? json_decode($sheet['equipment'], true) : [];
    $schedule = $sheet['schedule'] ? json_decode($sheet['schedule'], true) : [];
} else {
    $productionCrew = null;
    $clientContacts = [];
    $equipment = [];
    $schedule = [];
}

// First time opening the call sheet for this booking: prefill the crew
// list from the booking's actual attendees rather than starting blank.
if ($productionCrew === null) {
    $productionCrew = array_map(function ($a) use ($callTime) {
        return [
            'name' => $a['name'],
            'title' => $a['role'] ?? '',
            'contact' => $a['phone'] ?? '',
            'email' => $a['email'],
            'call_time' => $callTime,
            'reg' => $a['car_reg'] ?? '',
        ];
    }, $attendees);
} else {
    // A call sheet saved before phones/regs were kept on People: fill a blank
    // number from People, and a reg on rows saved before there was a reg
    // (a reg deleted on purpose since is left blank).
    $byName = [];
    foreach ($pdo->query('SELECT name, phone, car_reg FROM people')->fetchAll() as $p) {
        $byName[mb_strtolower(trim($p['name']))] = $p;
    }
    foreach ($productionCrew as &$row) {
        $p = $byName[mb_strtolower(trim((string) ($row['name'] ?? '')))] ?? null;
        if (!$p) continue;
        if (trim((string) ($row['contact'] ?? '')) === '' && !empty($p['phone'])) $row['contact'] = $p['phone'];
        if (!array_key_exists('reg', $row)) $row['reg'] = $p['car_reg'] ?? '';
    }
    unset($row);
}

// The booking's on Fuzzy Duck kit: the default kit as the first equipment
// line, on a call sheet not saved yet.
$defaultKit = app_setting($pdo, 'default_fd_kit');
if (!$sheet && ($booking['kit_source'] ?? '') === 'fuzzy_duck' && is_array($defaultKit) && trim((string) ($defaultKit['items'] ?? '')) !== '') {
    array_unshift($equipment, ['supplier' => $defaultKit['supplier'] ?? 'Fuzzy Duck', 'items' => $defaultKit['items']]);
}

json_ok([
    'booking' => [
        'id' => (int) $booking['id'],
        'title' => $booking['title'],
        'location' => $booking['location'],
        'what3words' => $booking['what3words'],
        'start_datetime' => $booking['start_datetime'],
        'end_datetime' => $booking['end_datetime'],
        'kit_source' => $booking['kit_source'] ?? '',
        'synergist_job_number' => $booking['synergist_job_number'] ?? '',
    ],
    'day_info' => $sheet['day_info'] ?? '',
    'general_notes' => $sheet['general_notes'] ?? '',
    'images' => !empty($sheet['images']) ? (json_decode($sheet['images'], true) ?: []) : [],
    'default_kit' => $defaultKit,
    'people' => array_map(fn($p) => ['name' => $p['name'], 'phone' => $p['phone'] ?? '', 'car_reg' => $p['car_reg'] ?? ''],
        $pdo->query('SELECT name, phone, car_reg FROM people WHERE active = 1 ORDER BY name')->fetchAll()),
    'location_contact_name' => $sheet['location_contact_name'] ?? '',
    'location_contact_phone' => $sheet['location_contact_phone'] ?? '',
    'parking_notes' => $sheet['parking_notes'] ?? '',
    'weather_summary' => $sheet['weather_summary'] ?? '',
    'weather_icons' => !empty($sheet['weather_icons']) ? json_decode($sheet['weather_icons'], true) : null,
    'weather_location' => $sheet['weather_location'] ?? '',
    'sunrise_sunset' => $sheet['sunrise_sunset'] ?? '',
    'weather_location_override' => $sheet['weather_location_override'] ?? '',
    'location_map' => $sheet['location_map'] ?? '',
    'production_crew' => $productionCrew,
    'client_contacts' => $clientContacts,
    'equipment' => $equipment,
    'schedule' => $schedule,
    'nearest_ae' => $sheet['nearest_ae'] ?? '',
    'saved' => (bool) $sheet,
    'updated_at' => $sheet ? (int) $sheet['updated_ts'] : null,
]);
