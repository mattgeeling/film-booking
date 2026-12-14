<?php

require_once __DIR__ . '/../../lib/bootstrap.php';
require_once __DIR__ . '/../../lib/booking_query.php';
require_once __DIR__ . '/../../lib/doc_schema.php';

require_login();
ensure_doc_schema(db());

$bookingId = (int) ($_GET['booking_id'] ?? 0);
if ($bookingId <= 0) {
    json_error('Missing or invalid booking_id');
}

$pdo = db();

$bookingStmt = $pdo->prepare(
    'SELECT b.*, c.name AS client_name
     FROM bookings b LEFT JOIN clients c ON c.id = b.client_id
     WHERE b.id = ?'
);
$bookingStmt->execute([$bookingId]);
$booking = $bookingStmt->fetch();
if (!$booking) {
    json_error('Booking not found', 404);
}

$raStmt = $pdo->prepare('SELECT *, UNIX_TIMESTAMP(updated_at) AS updated_ts FROM risk_assessments WHERE booking_id = ?');
$raStmt->execute([$bookingId]);
$ra = $raStmt->fetch();

$callSheetStmt = $pdo->prepare('SELECT location_contact_name, location_contact_phone, nearest_ae, production_crew FROM call_sheets WHERE booking_id = ?');
$callSheetStmt->execute([$bookingId]);
$callSheet = $callSheetStmt->fetch();

function ra_default_standard_arrangements(): array
{
    return [
        'fire_detection' => ['answer' => 'Yes', 'detail' => 'Location manager to provide details of smoke detectors and alarms'],
        'fire_exits' => ['answer' => 'Yes', 'detail' => 'Location manager to advise crew of fire exits, ensure they are unlocked and communicate these along with the fire assembly points.'],
        'fire_extinguishers' => ['answer' => 'Yes', 'detail' => ''],
        'fire_briefing' => ['answer' => 'Yes', 'detail' => 'Location manager to conduct tool box talk on evacuation process on arrival. For filming at businesses emergency protocol will be in place, fire exits marked, and extinguishers available. Evacuate and wait safe distance outside the building. Call 999 immediately.'],
        'first_aiders' => ['answer' => 'N/A', 'detail' => 'Paramedic not deemed required for this filming. First aid kit carried with crew. First aider in crew.'],
        'heating_ventilation' => ['answer' => 'Yes', 'detail' => 'Crew working indoors in a heated/ventilated private space.'],
        'drinking_water' => ['answer' => 'Yes', 'detail' => 'Crew to carry refillable bottles.'],
        'washing_changing' => ['answer' => 'Yes', 'detail' => 'Toilets available on location.'],
    ];
}

/** An install's arrangements: each with a control and a status, and when it was assessed. */
function ra_install_standard_arrangements(): array
{
    return [
        'kind' => 'install',
        'assessment_date' => '',
        'rows' => [
            ['category' => 'Fire', 'control' => 'Venue contact to brief the installation team on alarms, fire exits and assembly points. Exits and escape routes must remain clear throughout the work.', 'status' => 'Confirm on arrival'],
            ['category' => 'Emergency', 'control' => 'In an emergency, stop work, make equipment safe if this can be done without risk, evacuate by the nearest safe exit and follow venue procedures. Call 999 where required.', 'status' => 'In place'],
            ['category' => 'First aid', 'control' => 'Venue first-aid arrangements and the location of the nearest first-aid kit/first aider to be confirmed on arrival.', 'status' => 'Confirm on arrival'],
            ['category' => 'Welfare', 'control' => 'Toilets, drinking water and suitable rest breaks to be available to the installation team.', 'status' => 'Available'],
        ],
    ];
}

/** The hazards from the Eureka Selfie install, as a starting point. */
function ra_install_hazards(): array
{
    return [
        [
            'hazard' => 'Electrical equipment / electric shock',
            'to_whom' => 'Installation team, venue staff and visitors',
            'level' => 'Low',
            'precautions' => "Use only suitable, serviceable equipment and power supplies; visually inspect leads, plugs and adapters before use.\nDo not use damaged equipment. Isolate it immediately and report the defect.\nDo not overload sockets or daisy-chain extension leads. Keep connections dry and ventilated.\nPower down and isolate equipment before changing connections where practicable.\nAgree power points with the venue and keep power supplies accessible.",
        ],
        [
            'hazard' => 'Trailing cables / slips and trips',
            'to_whom' => 'Installation team, venue staff and visitors',
            'level' => 'Low',
            'precautions' => "Plan cable routes before work begins and keep routes away from doors, stairs, fire exits and public walkways.\nUse cable covers or securely tape temporary cables; neatly secure permanent cabling.\nKeep tools, packaging and equipment consolidated in a designated work area.\nMaintain good housekeeping and remove waste as work progresses.\nRestrict public access to the immediate work area where necessary.",
        ],
        [
            'hazard' => 'Manual handling',
            'to_whom' => 'Installation team',
            'level' => 'Low',
            'precautions' => "Assess weight, size, route and final position before lifting equipment.\nUse two people or suitable handling aids for awkward or heavy items.\nLift within individual capability using a stable stance and keeping the load close to the body.\nWear suitable footwear and keep the carrying route clear and well lit.\nDo not lift where an existing injury or condition makes the task unsafe.",
        ],
        [
            'hazard' => 'Work at height / access equipment',
            'to_whom' => 'Installation team and people nearby',
            'level' => 'Low',
            'precautions' => "Avoid work at height where possible. Use a suitable step ladder or podium - never chairs or improvised platforms.\nInspect access equipment before use and place it on firm, level ground.\nMaintain three points of contact; do not overreach. Reposition the access equipment instead.\nA second person must control the area and assist where appropriate.\nDo not work above members of the public; keep the area below clear.",
        ],
        [
            'hazard' => 'Hand tools and installation work',
            'to_whom' => 'Installation team and people nearby',
            'level' => 'Low',
            'precautions' => "Use the correct tool for the task and inspect tools before use.\nKeep hands clear of cutting and fixing points; wear appropriate eye or hand protection where required.\nDo not leave tools unattended or accessible to visitors.\nConfirm the location of concealed services before drilling or fixing into any surface.\nStop work if the mounting surface, fixings or equipment position is unsuitable.",
        ],
        [
            'hazard' => 'Public access / occupied venue',
            'to_whom' => 'Visitors, venue staff and installation team',
            'level' => 'Low',
            'precautions' => "Coordinate work with the venue and, where possible, complete disruptive work outside public opening hours.\nUse barriers or a controlled work zone around tools, open equipment and cable routes.\nMaintain clear emergency access and follow all instructions from the venue contact.\nPause work if members of the public enter the controlled area or conditions become unsafe.",
        ],
        [
            'hazard' => 'Equipment positioning and ventilation',
            'to_whom' => 'Installation team, venue staff and visitors',
            'level' => 'Low',
            'precautions' => "Position PCs, switches and adapters on stable surfaces or secure them using suitable fixings.\nKeep ventilation openings clear and allow adequate airflow around powered equipment.\nKeep equipment away from water, heat sources and areas where it could be knocked or interfered with.\nSecure loose adapters and power supplies to prevent strain on sockets and connectors.",
        ],
        [
            'hazard' => 'Network, image and system data',
            'to_whom' => 'Client, venue and visitors',
            'level' => 'Low',
            'precautions' => "Use the local network only for the intended installation and do not connect unapproved devices.\nKeep system credentials and configuration information secure.\nUse test images during commissioning wherever possible and remove them after testing.\nConfirm the live system's photo retention and deletion behaviour with the client before handover.",
        ],
    ];
}

function ra_default_hazards(): array
{
    return [
        [
            'hazard' => 'ASSAULT BY PERSON',
            'to_whom' => 'LOCATION CREW',
            'level' => '1',
            'precautions' => "All contributors are background checked during the casting period and have not found anything to raise any flags towards anti-social behaviour\nCrew to be buddied up to reduce risk from lone workers, where possible\nKeep in contact with production office and check in after filming.\nCrew do not have cash float\nKeep valuables/kit out of sight and equipment stored carefully\nValuables/kit not to be left unattended at any time and not be left in vehicles overnight.\nValuables/kit to be left in safe locked location (studio).\nCrew will not engage in negative or aggressive conversations with the general public and will avoid aggressive situations on the road.\nEnsure any threats or changes to situation are communicated across team at earliest opportunity and acknowledged.\nIf any crew feel uncomfortable then all must leave immediately.",
        ],
        [
            'hazard' => 'FILMING IN LOCATION',
            'to_whom' => 'LOCATION CREW',
            'level' => '2',
            'precautions' => "All equipment is to be supervised at all times and must not block walkways or fire exits.\nAll cables to be suitably ramped, taped or flown.\nCables should also be run alongside walls if possible.",
        ],
        [
            'hazard' => 'DRIVING – OFF-CAMERA VEHICLE IMPACT/COLLISION',
            'to_whom' => 'ALL',
            'level' => '3',
            'precautions' => "Only competent, confident drivers will be asked to drive.\nDrivers licence to be submitted to Production prior to shoot and checked for restrictions, codes, conditions/diseases which may affect driving.\nOnly insured crew will drive vehicles\nSpeed limits and rules of the road must be adhered to. Seat belts worn\nBefore each departure factor in time for standard vehicle checks – fuel, oil, water, lights, hazards, wing mirrors, windscreens.\nBefore departure check weather forecast\nNo mobile phones when driving, no eating or drinking while driving or other distractions like loud music.\nDo not drive under influence of alcohol/drugs or when taking medication that makes you feel drowsy.\nDriving in dark/bad weather increases risk of accident and lowers braking reaction time.\nEnsure all kit is properly secured in boot or footwell.\nIf it's felt a member of the team is driving unsafely, this must be reported to PM\nIf any driver does not feel safe to drive, they MUST not drive and should report to PM\nCrew have been advised in case of an accident – call 999 if in need of medical attention. Call PM as soon as possible once safe/being looked after. Swap contact/insurance details. Call production to follow up. Do not admit any blame.",
        ],
        [
            'hazard' => 'PHYSICAL FATIGUE',
            'to_whom' => 'LOCATION CREW, CONTRIBUTORS',
            'level' => '2',
            'precautions' => "All filming will be filmed in one location, to limit time spent in transit and potentially increasing hours of shooting day.\nWorking day is carefully scheduled on a scene-by-scene basis at the planning stage to reduce chance of schedule overrun.\nOne-hour breaks for lunch and rest breaks during day will be factored in\nSchedule minimum of 11 hours break between shoot days\nDriving to be shared between crew members\nAll crew/contributors have completed Fitness to Participate/Work and Covid-19 declaration forms prior to employment to alert production confidentially to any underlying health conditions\nClear lines for team to refer up to Director for any concerns on physical wellbeing\nCrew to flag to Director any concerns or changes in physical well-being and/or tiredness before, during or after the shoot.",
        ],
        [
            'hazard' => 'FIRE',
            'to_whom' => 'LOCATION CREW',
            'level' => '2',
            'precautions' => "For filming at businesses: member of staff to give briefing of fire protocol including fire evacuation procedure, fire exits, fire extinguishers etc on crew arrival\nIn the event of any fire – sound the alarm and/or call 999 and evacuate.\nDo not use lifts in event of a fire.\nDo not stop to take personal possessions.\nKeep close to the floor in smoky conditions",
        ],
        [
            'hazard' => 'ELECTRIC SHOCK',
            'to_whom' => 'CAST, CREW',
            'level' => '2',
            'precautions' => "Equipment will be kept to a minimum for each designated scene\nEquipment should be stored securely away from cast/business members still on premises\nIf needing to re-charge - check with property owners/location representative if plugging in equipment and undertake a visual check of any sockets prior to plugging in\nAll equipment is to be tested prior to checking out for location – either by technician or facilities house or freelancer depending on owner of equipment\nEquipment must be annually PAT tested to assure electrical safety\nAny technical issues or broken kit to be taken out of circulation and reported to PM immediately.\nVisually inspect equipment prior to use – frayed cables, bad connections etc\nDo not overload charging points, or 'daisy chain' adapters\nExcess electrical cable should not be left coiled as it can lead to overheating\nAll personal electrical equipment, including chargers, must be appropriately safety-rated.\nCrew will inspect all lithium batteries before and throughout the shoot.\nAny signs of leaking or expansion will be reported, and the batteries taken out of circulation.\nCrew to take additional care with lithium batteries. Be aware that overcharging or dropping/damaging them may result in the batteries bursting into flames.",
        ],
        [
            'hazard' => 'FOOD HYGIENE',
            'to_whom' => 'LOCATION CREW',
            'level' => '2',
            'precautions' => "Drink bottles to be name labelled on location to ensure crew do not drink from same bottle\nLunch should be eaten in vehicle or at location to limit need to go into restaurants.\nAlcohol should not be consumed by crew on location or during the working day\nIf eating food from takeaways request disposable cutlery\nFor food purchased from shops or takeaways, packaging should be wiped over with anti-bac wipes on purchase/collection.\nCrew will bring pre-prepared food and drinks to location where possible.\nLocal reputable companies will be used for ordering lunches/dinners.\nAll food waste including packaging to be disposed of into a closed top bin and removed from location, ensuring the location is checked for any rubbish before leaving.",
        ],
        [
            'hazard' => 'MANUAL HANDLING',
            'to_whom' => 'LOCATION CREW',
            'level' => '2',
            'precautions' => "Production will ensure parking is as close to location as possible to avoid having to carry equipment far\nCrew will ensure manual handling can be shared so one member is not carrying all the kit every day\nManual handling avoided where possible. Only trained, competent people to carry out manual handling tasks.\nAll loads to be assessed before lifting.\nFit-for-purpose handling aids provided where necessary and suitable.\nSuitable footwear to be worn.\nNo one with pre-existing back injuries to undertake such tasks or if pregnant.\nRoutes to be checked for obstructions and lighting before task commences.\nCrew to be aware of any personal musculoskeletal injuries/disease. Only lift within your capabilities.\nOnly lift within individual capability. Think before lifting – where will it be placed? Keep the load close to the waist. Adopt a stable position. Get a good hold. Keep the back straight, use the leg muscles, keep elbows tucked in.",
        ],
        [
            'hazard' => 'SLIPS, TRIPS, FALLS / TRIP HAZARD / ACCESS / EGRESS',
            'to_whom' => 'LOCATION CREW, CAST',
            'level' => '3',
            'precautions' => "Light stands to be weighted with sandbags.\nLights to be positioned away from flammable material.\nLighting heads will be left to cool before handling/wrapping. Suitable protective gloves worn if handling hot lighting heads.\nStands positioned to ensure they are not blocking exits, doorways, top of stairs or anywhere else likely to pose a trip hazard\nConsolidate kit and store neatly packed out of the way when not in use\nTape cables down to avoid potential trip hazards using gaffer tape\nDo not block access/egress, footpaths, main corridor, hallways or fire exits\nBe alert! Pay due care and attention at all times\nTake extra care going up and down external and internal stairs to locations. Hold onto handrails. Take your time and don't rush\nCrew to wear sensible flat footwear with grips\nMop up any spills immediately. Only drinks with lids to be consumed on location\nEnsure suitable emergency RV point is arranged outside the building and communicated to each team member.",
        ],
        [
            'hazard' => 'DATA PROTECTION / PRIVACY',
            'to_whom' => 'LOCATION CREW',
            'level' => '2',
            'precautions' => "Call sheets are to be marked as confidential documents\nCall sheets and other production documents should only be printed where necessary\nLocation team briefed not to leave any call sheets/paperwork on location\nAny data files carried by location crew should be stored on encrypted memory sticks\nAll details of telephone, emails, home addresses should be kept confidential",
        ],
    ];
}

/** A drone risk assessment's starting point (from the UU1350 drone RA, Dec 2026). */
function ra_drone_defaults(): array
{
    return [
        'checklist' => [
            ['hazard' => 'Flight restriction zone (FRZ) / controlled airspace', 'remedy' => 'Check the airspace map before the shoot and mark any FRZ on the flight map. Do not fly within an airport FRZ or runway path without permission. Keep flight time to a minimum and keep as low as possible.', 'risk' => '4'],
            ['hazard' => 'Uncommanded loss of height', 'remedy' => "Ensure that the amount of time the UAV is flying in the vicinity of people, property or other sensitive areas is kept to a minimum.\nEnsure that at all times we operate within the 'Permissions' granted by the CAA.", 'risk' => '2'],
            ['hazard' => 'Battery exhaustion', 'remedy' => "Check battery charge prior to flight; don't fly beyond 20 minutes or 30%.\nEnsure a sufficient number of batteries are available before leaving for location.", 'risk' => '2'],
            ['hazard' => 'Spinning propellers', 'remedy' => "Ensure that all personnel remain clear once the craft is powered.\nDuring take off and landing ensure that a safe cordon remains in place.\nMaintain a good look-out at all times.", 'risk' => '1'],
            ['hazard' => 'Pilot incapacitation', 'remedy' => 'Ensure all relevant personnel are aware of the failsafe trigger mounted upon the controller unit.', 'risk' => '1'],
            ['hazard' => 'Unusual site circumstance', 'remedy' => 'Ensure personnel are exclusively flying where allowed to — away from any hazardous areas.', 'risk' => '1'],
            ['hazard' => 'Unsuitable weather', 'remedy' => "Weather forecast to be checked ahead of the flight schedule.\nIf safe to fly, then proceed. If unsuitable, postpone.", 'risk' => '2'],
            ['hazard' => 'Overhead lines', 'remedy' => 'The pilot must identify all overhead cables prior to flying the drone. This will be completed as a dynamic risk assessment, and the pilot will keep the drone at least 50m away from any overhead cables, as requested by National Grid.', 'risk' => '3'],
            ['hazard' => 'Preservation of buildings', 'remedy' => 'Avoid flying within 50m of buildings where possible.', 'risk' => '2'],
        ],
        'method' => implode("\n", [
            '1. Only competent and authorised persons with Operational Authorisation from the CAA are allowed to pilot drones for Fuzzy Duck, and will work within the operational limits of the operator\'s manual.',
            '2. A risk assessment will be carried out before the project starts to confirm the safety of the task, and a site survey completed. The flight will only proceed if the pilot deems the route safe. Where necessary the pilot may change the planned flight path for a safer route.',
            '3. The pilot will prepare safe take-off and landing positions free of any obstacles, obstructions and persons.',
            '4. The pilot will check the drone and all related equipment. All flights will start with batteries at full charge.',
            '5. The drone will always be flown within visual line of sight at an altitude no higher than 400ft from ground level.',
            '6. The drone will remain a minimum of 30m away on take-off and landing, and 50m in general flight, from members of the public who are not informed or under the pilot\'s control.',
            '7. Where possible, the pilot will find alternatives to hovering or loitering the drone over property, sensitive areas and people.',
            '8. Where there are overhead lines, the pilot will keep at a safe height and distance.',
            '9. Where the flight path needs to enter a flight restricted zone, the pilot will contact the necessary authorities first.',
            '10. When the drone indicates its batteries are at 30%, the pilot will assess the power needed, finish the filming or photography sequence and return the drone to the landing location to change batteries.',
            '11. When the drone filming is complete, the footage will be checked and saved for later editing.',
        ]),
    ];
}

// A booking changed between film and install: what's saved is the other kind,
// so show that kind's defaults. Nothing's overwritten until it's saved.
$bookingType = booking_type_of($booking);
$isInstall = $bookingType === 'install';
$savedStandard = ($ra && $ra['standard_arrangements']) ? json_decode($ra['standard_arrangements'], true) : null;
$useSaved = $savedStandard !== null && isset($savedStandard['rows']) === $isInstall;
$standardArrangements = $useSaved ? $savedStandard : ($isInstall ? ra_install_standard_arrangements() : ra_default_standard_arrangements());
$hazards = ($useSaved && $ra['hazards']) ? json_decode($ra['hazards'], true) : ($isInstall ? ra_install_hazards() : ra_default_hazards());

$locationContact = $ra['location_contact'] ?? '';
if ($locationContact === '' && $callSheet) {
    $locationContact = trim(($callSheet['location_contact_name'] ?? '') . ($callSheet['location_contact_phone'] ? ' — ' . $callSheet['location_contact_phone'] : ''));
}
$nearestAe = $ra['nearest_ae'] ?? '';
if ($nearestAe === '' && $callSheet) {
    $nearestAe = $callSheet['nearest_ae'] ?? '';
}

$crewExperts = $ra['crew_experts'] ?? '';
// An install's team starts as the people on the booking.
if ($crewExperts === '' && $isInstall) {
    $peopleStmt = $pdo->prepare('SELECT p.name, p.role FROM booking_people bp JOIN people p ON p.id = bp.person_id WHERE bp.booking_id = ? ORDER BY p.name');
    $peopleStmt->execute([$bookingId]);
    $crewExperts = implode("\n", array_map(fn($p) => $p['role'] ? $p['name'] . ' - ' . $p['role'] : $p['name'], $peopleStmt->fetchAll()));
}
if ($crewExperts === '' && $callSheet && $callSheet['production_crew']) {
    $crew = json_decode($callSheet['production_crew'], true) ?: [];
    $crewExperts = implode("\n", array_filter(array_map(function ($row) {
        $line = trim($row['name'] ?? '');
        if ($line !== '' && !empty($row['title'])) {
            $line .= ' - ' . $row['title'];
        }
        return $line;
    }, $crew)));
}
if ($crewExperts === '' && (int) $booking['is_standalone_doc'] === 1) {
    $peopleStmt = $pdo->query('SELECT name, role FROM people WHERE active = 1 AND is_main_shooter = 1 ORDER BY name ASC');
    $crewExperts = implode("\n", array_map(function ($p) {
        return $p['role'] ? $p['name'] . ' - ' . $p['role'] : $p['name'];
    }, $peopleStmt->fetchAll()));
}

json_ok([
    'booking' => [
        'id' => (int) $booking['id'],
        'booking_type' => $bookingType,
        'title' => $booking['title'],
        'location' => $booking['location'],
        'what3words' => $booking['what3words'],
        'client_name' => $booking['client_name'],
        'synergist_job_number' => $booking['synergist_job_number'] ?? '',
        'start_datetime' => $booking['start_datetime'],
        'end_datetime' => $booking['end_datetime'],
    ],
    'client_name' => $ra['client_name'] ?? ($booking['client_name'] ?? ''),
    'location_contact' => $locationContact,
    'director_name' => $ra['director_name'] ?? '',
    'director_email' => $ra['director_email'] ?? '',
    'director_mobile' => $ra['director_mobile'] ?? '',
    'production_manager_name' => $ra['production_manager_name'] ?? '',
    'production_manager_email' => $ra['production_manager_email'] ?? '',
    'production_manager_mobile' => $ra['production_manager_mobile'] ?? '',
    'brief_description' => $ra['brief_description'] ?? '',
    'crew_experts' => $crewExperts,
    'nearest_ae' => $nearestAe,
    'standard_arrangements' => $standardArrangements,
    'hazards' => $hazards,
    'signoff_director_name' => $ra['signoff_director_name'] ?? '',
    'signoff_director_date' => $ra['signoff_director_date'] ?? '',
    'signoff_producer_name' => $ra['signoff_producer_name'] ?? '',
    'signoff_producer_date' => $ra['signoff_producer_date'] ?? '',
    'drone' => !empty($ra['drone']) ? json_decode($ra['drone'], true) : null,
    'drone_defaults' => ra_drone_defaults(),
    'drone_pilots' => app_setting($pdo, 'drone_pilots') ?: (object) [],
    'images' => !empty($ra['images']) ? (json_decode($ra['images'], true) ?: []) : [],
    'saved' => (bool) $ra,
    'updated_at' => $ra ? (int) $ra['updated_ts'] : null,
]);
