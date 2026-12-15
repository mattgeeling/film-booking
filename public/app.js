(() => {
  const GRID_START_HOUR = 7;
  const GRID_END_HOUR = 19;
  const PX_PER_HOUR = 60;
  const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const STATUS_LABELS = { pencil: '✎ Pencil', confirmed: '✓ Confirmed' };
  const UNAVAILABLE_PERIOD_LABELS = { all_day: 'All day', am: 'AM', pm: 'PM' };
  const WEEKDAY_LABELS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const CHECKLIST_ITEMS = [
    { key: 'call_sheet', elKey: 'CallSheet', label: 'Call Sheet', required: true, hasNotRequired: true },
    { key: 'risk_assessment', elKey: 'RiskAssessment', label: 'Risk Assessment', required: true },
    { key: 'shot_list', elKey: 'ShotList', label: 'Shot List', required: true, hasNotRequired: true },
    { key: 'preproduction_creative', elKey: 'PreproductionCreative', label: 'Pre-production creative', required: false },
    { key: 'additional_documents', elKey: 'AdditionalDocuments', label: 'Additional documents', required: false },
  ];

  function activeRequiredChecklistItems(booking) {
    return CHECKLIST_ITEMS.filter((item) => item.required && !(item.hasNotRequired && booking['checklist_' + item.key + '_na']));
  }
  const GOOGLE_CLIENT_ID = '1020593076419-tv5l93390dog560otm0o2p87h36vq1rs.apps.googleusercontent.com';

  const state = {
    weekStart: mondayOf(new Date()),
    bookings: [],
    people: [],
    clients: [],
    blockedDaysByDate: {},
    unavailableByDate: {},
    recurringUnavailability: [],
    adminSubView: 'clients',
    callSheetBooking: null,
    shotListBooking: null,
    riskAssessmentBooking: null,
    standaloneDocType: null,
    emailPreviewKind: 'booking',
    emailPreviewBookingId: null,
    kitUsagePageMonth: null,
    currentView: 'week',
    monthStr: null,
    monthBookings: [],
    filters: { personId: '', clientId: '', kit: '' },
    editingId: null,
  };

  const el = {
    weekGrid: document.getElementById('weekGrid'),
    weekBody: document.getElementById('weekBody'),
    weekLabel: document.getElementById('weekLabel'),
    weekTally: document.getElementById('weekTally'),
    peopleSummaryList: document.getElementById('peopleSummaryList'),
    prevWeek: document.getElementById('prevWeek'),
    nextWeek: document.getElementById('nextWeek'),
    todayBtn: document.getElementById('todayBtn'),
    addBookingBtn: document.getElementById('addBookingBtn'),
    downloadWeekBtn: document.getElementById('downloadWeekBtn'),
    printHeader: document.getElementById('printHeader'),
    modalBackdrop: document.getElementById('modalBackdrop'),
    bookingForm: document.getElementById('bookingForm'),
    fieldBookingType: document.getElementById('fieldBookingType'),
    modalTitle: document.getElementById('modalTitle'),
    fieldTitle: document.getElementById('fieldTitle'),
    fieldJobNumber: document.getElementById('fieldJobNumber'),
    fieldJobHint: document.getElementById('fieldJobHint'),
    jobOptions: document.getElementById('jobOptions'),
    fieldDate: document.getElementById('fieldDate'),
    fieldEndDate: document.getElementById('fieldEndDate'),
    fieldStart: document.getElementById('fieldStart'),
    fieldEnd: document.getElementById('fieldEnd'),
    fieldLocation: document.getElementById('fieldLocation'),
    fieldLocationMapsLink: document.getElementById('fieldLocationMapsLink'),
    fieldWhat3Words: document.getElementById('fieldWhat3Words'),
    fieldWhat3WordsLink: document.getElementById('fieldWhat3WordsLink'),
    fieldShootPrepFolderUrl: document.getElementById('fieldShootPrepFolderUrl'),
    fieldShootPrepFolderLink: document.getElementById('fieldShootPrepFolderLink'),
    fieldClient: document.getElementById('fieldClient'),
    fieldKitSource: document.getElementById('fieldKitSource'),
    fieldAttendees: document.getElementById('fieldAttendees'),
    fieldNotes: document.getElementById('fieldNotes'),
    fieldSkipCalendarSync: document.getElementById('fieldSkipCalendarSync'),
    fieldChecklistCallSheet: document.getElementById('fieldChecklistCallSheet'),
    fieldChecklistRiskAssessment: document.getElementById('fieldChecklistRiskAssessment'),
    fieldChecklistShotList: document.getElementById('fieldChecklistShotList'),
    fieldChecklistShotListNa: document.getElementById('fieldChecklistShotListNa'),
    fieldChecklistCallSheetNa: document.getElementById('fieldChecklistCallSheetNa'),
    fieldChecklistPreproductionCreative: document.getElementById('fieldChecklistPreproductionCreative'),
    fieldChecklistAdditionalDocuments: document.getElementById('fieldChecklistAdditionalDocuments'),
    fieldChecklistCallSheetBy: document.getElementById('fieldChecklistCallSheetBy'),
    fieldChecklistRiskAssessmentBy: document.getElementById('fieldChecklistRiskAssessmentBy'),
    fieldChecklistShotListBy: document.getElementById('fieldChecklistShotListBy'),
    fieldChecklistPreproductionCreativeBy: document.getElementById('fieldChecklistPreproductionCreativeBy'),
    fieldChecklistAdditionalDocumentsBy: document.getElementById('fieldChecklistAdditionalDocumentsBy'),
    fieldChecklistCallSheetUrl: document.getElementById('fieldChecklistCallSheetUrl'),
    fieldChecklistRiskAssessmentUrl: document.getElementById('fieldChecklistRiskAssessmentUrl'),
    fieldChecklistShotListUrl: document.getElementById('fieldChecklistShotListUrl'),
    fieldChecklistPreproductionCreativeUrl: document.getElementById('fieldChecklistPreproductionCreativeUrl'),
    fieldChecklistAdditionalDocumentsUrl: document.getElementById('fieldChecklistAdditionalDocumentsUrl'),
    fieldChecklistCallSheetUrlLink: document.getElementById('fieldChecklistCallSheetUrlLink'),
    fieldChecklistRiskAssessmentUrlLink: document.getElementById('fieldChecklistRiskAssessmentUrlLink'),
    fieldChecklistShotListUrlLink: document.getElementById('fieldChecklistShotListUrlLink'),
    fieldChecklistPreproductionCreativeUrlLink: document.getElementById('fieldChecklistPreproductionCreativeUrlLink'),
    fieldChecklistAdditionalDocumentsUrlLink: document.getElementById('fieldChecklistAdditionalDocumentsUrlLink'),
    openAllDocsBtn: document.getElementById('openAllDocsBtn'),
    openAllDocsList: document.getElementById('openAllDocsList'),
    downloadAllDocsBtn: document.getElementById('downloadAllDocsBtn'),
    formError: document.getElementById('formError'),
    cancelModalBtn: document.getElementById('cancelModalBtn'),
    deleteBookingBtn: document.getElementById('deleteBookingBtn'),
    confirmBookingBtn: document.getElementById('confirmBookingBtn'),
    unconfirmBookingBtn: document.getElementById('unconfirmBookingBtn'),
    emailConfirmationBtn: document.getElementById('emailConfirmationBtn'),
    emailCallSheetBtn: document.getElementById('emailCallSheetBtn'),
    emailPreviewBackdrop: document.getElementById('emailPreviewBackdrop'),
    emailPreviewRecipients: document.getElementById('emailPreviewRecipients'),
    emailPreviewSubject: document.getElementById('emailPreviewSubject'),
    emailPreviewFrame: document.getElementById('emailPreviewFrame'),
    emailPreviewError: document.getElementById('emailPreviewError'),
    cancelEmailPreviewBtn: document.getElementById('cancelEmailPreviewBtn'),
    sendEmailPreviewBtn: document.getElementById('sendEmailPreviewBtn'),
    openCallSheetBtn: document.getElementById('openCallSheetBtn'),
    callSheetBackdrop: document.getElementById('callSheetBackdrop'),
    callSheetTitle: document.getElementById('callSheetTitle'),
    csShootDateRow: document.getElementById('csShootDateRow'),
    csShootDate: document.getElementById('csShootDate'),
    csLocation: document.getElementById('csLocation'),
    csWhat3Words: document.getElementById('csWhat3Words'),
    csCopyFromSelect: document.getElementById('csCopyFromSelect'),
    csCopyFromBtn: document.getElementById('csCopyFromBtn'),
    csCopyFromNote: document.getElementById('csCopyFromNote'),
    csDayInfo: document.getElementById('csDayInfo'),
    csLocationContactName: document.getElementById('csLocationContactName'),
    csLocationContactPhone: document.getElementById('csLocationContactPhone'),
    csParkingNotes: document.getElementById('csParkingNotes'),
    csFetchWeatherBtn: document.getElementById('csFetchWeatherBtn'),
    csWeatherError: document.getElementById('csWeatherError'),
    csWeatherLocationOverride: document.getElementById('csWeatherLocationOverride'),
    csWeatherLocationNote: document.getElementById('csWeatherLocationNote'),
    csWeatherIconPreview: document.getElementById('csWeatherIconPreview'),
    csWeatherSummary: document.getElementById('csWeatherSummary'),
    csWeatherIcons: document.getElementById('csWeatherIcons'),
    csWeatherLocation: document.getElementById('csWeatherLocation'),
    csSunriseSunset: document.getElementById('csSunriseSunset'),
    csProductionRows: document.getElementById('csProductionRows'),
    csAddProductionRow: document.getElementById('csAddProductionRow'),
    csClientRows: document.getElementById('csClientRows'),
    csAddClientRow: document.getElementById('csAddClientRow'),
    csEquipmentRows: document.getElementById('csEquipmentRows'),
    csAddEquipmentRow: document.getElementById('csAddEquipmentRow'),
    csScheduleRows: document.getElementById('csScheduleRows'),
    csAddScheduleRow: document.getElementById('csAddScheduleRow'),
    csNearestAe: document.getElementById('csNearestAe'),
    csLoadMapBtn: document.getElementById('csLoadMapBtn'),
    csMapError: document.getElementById('csMapError'),
    csLocationMapPreview: document.getElementById('csLocationMapPreview'),
    csLocationMap: document.getElementById('csLocationMap'),
    csFindHospitalBtn: document.getElementById('csFindHospitalBtn'),
    csHospitalError: document.getElementById('csHospitalError'),
    csHospitalCandidates: document.getElementById('csHospitalCandidates'),
    csUseHospitalBtn: document.getElementById('csUseHospitalBtn'),
    callSheetError: document.getElementById('callSheetError'),
    callSheetSavedNote: document.getElementById('callSheetSavedNote'),
    cancelCallSheetBtn: document.getElementById('cancelCallSheetBtn'),
    printCallSheetBtn: document.getElementById('printCallSheetBtn'),
    saveCallSheetBtn: document.getElementById('saveCallSheetBtn'),
    callSheetPrintArea: document.getElementById('callSheetPrintArea'),
    openShotListBtn: document.getElementById('openShotListBtn'),
    shotListBackdrop: document.getElementById('shotListBackdrop'),
    shotListTitle: document.getElementById('shotListTitle'),
    slSubtitle: document.getElementById('slSubtitle'),
    slSections: document.getElementById('slSections'),
    slAddSection: document.getElementById('slAddSection'),
    shotListError: document.getElementById('shotListError'),
    shotListSavedNote: document.getElementById('shotListSavedNote'),
    cancelShotListBtn: document.getElementById('cancelShotListBtn'),
    printShotListBtn: document.getElementById('printShotListBtn'),
    saveShotListBtn: document.getElementById('saveShotListBtn'),
    shotListPrintArea: document.getElementById('shotListPrintArea'),
    openRiskAssessmentBtn: document.getElementById('openRiskAssessmentBtn'),
    riskAssessmentBackdrop: document.getElementById('riskAssessmentBackdrop'),
    riskAssessmentTitle: document.getElementById('riskAssessmentTitle'),
    raShootDateRow: document.getElementById('raShootDateRow'),
    raShootDate: document.getElementById('raShootDate'),
    raLocation: document.getElementById('raLocation'),
    raWhat3Words: document.getElementById('raWhat3Words'),
    raHeading: document.getElementById('raHeading'),
    raShootDateLabel: document.getElementById('raShootDateLabel'),
    raLeadLabel: document.getElementById('raLeadLabel'),
    raAssessmentDate: document.getElementById('raAssessmentDate'),
    raCrewHeading: document.getElementById('raCrewHeading'),
    raHazardsHeading: document.getElementById('raHazardsHeading'),
    raSignoffLeadLabel: document.getElementById('raSignoffLeadLabel'),
    raSignoffSecondLabel: document.getElementById('raSignoffSecondLabel'),
    raTemplateSelect: document.getElementById('raTemplateSelect'),
    raLoadTemplateBtn: document.getElementById('raLoadTemplateBtn'),
    raDeleteTemplateBtn: document.getElementById('raDeleteTemplateBtn'),
    raSaveTemplateBtn: document.getElementById('raSaveTemplateBtn'),
    raTemplateNote: document.getElementById('raTemplateNote'),
    raClientName: document.getElementById('raClientName'),
    raLocationContact: document.getElementById('raLocationContact'),
    raDirectorName: document.getElementById('raDirectorName'),
    raDirectorEmail: document.getElementById('raDirectorEmail'),
    raDirectorMobile: document.getElementById('raDirectorMobile'),
    raPmName: document.getElementById('raPmName'),
    raPmEmail: document.getElementById('raPmEmail'),
    raPmMobile: document.getElementById('raPmMobile'),
    raBriefDescription: document.getElementById('raBriefDescription'),
    raCrewExperts: document.getElementById('raCrewExperts'),
    raStandardRows: document.getElementById('raStandardRows'),
    raNearestAe: document.getElementById('raNearestAe'),
    raFindHospitalBtn: document.getElementById('raFindHospitalBtn'),
    raHospitalError: document.getElementById('raHospitalError'),
    raHospitalCandidates: document.getElementById('raHospitalCandidates'),
    raUseHospitalBtn: document.getElementById('raUseHospitalBtn'),
    raHazardRows: document.getElementById('raHazardRows'),
    raAddHazardRow: document.getElementById('raAddHazardRow'),
    raSignoffDirectorName: document.getElementById('raSignoffDirectorName'),
    raSignoffDirectorDate: document.getElementById('raSignoffDirectorDate'),
    raSignoffProducerName: document.getElementById('raSignoffProducerName'),
    raSignoffProducerDate: document.getElementById('raSignoffProducerDate'),
    riskAssessmentError: document.getElementById('riskAssessmentError'),
    riskAssessmentSavedNote: document.getElementById('riskAssessmentSavedNote'),
    cancelRiskAssessmentBtn: document.getElementById('cancelRiskAssessmentBtn'),
    printRiskAssessmentBtn: document.getElementById('printRiskAssessmentBtn'),
    saveRiskAssessmentBtn: document.getElementById('saveRiskAssessmentBtn'),
    riskAssessmentPrintArea: document.getElementById('riskAssessmentPrintArea'),
    syncResults: document.getElementById('syncResults'),
    conflictWarning: document.getElementById('conflictWarning'),
    viewWeekBtn: document.getElementById('viewWeekBtn'),
    viewMonthBtn: document.getElementById('viewMonthBtn'),
    monthView: document.getElementById('monthView'),
    prevMonth: document.getElementById('prevMonth'),
    thisMonthBtn: document.getElementById('thisMonthBtn'),
    nextMonth: document.getElementById('nextMonth'),
    monthLabel: document.getElementById('monthLabel'),
    monthGrid: document.getElementById('monthGrid'),
    filterPerson: document.getElementById('filterPerson'),
    filterClient: document.getElementById('filterClient'),
    filterKit: document.getElementById('filterKit'),
    clearFiltersBtn: document.getElementById('clearFiltersBtn'),
    viewPeopleBtn: document.getElementById('viewPeopleBtn'),
    weekControls: document.getElementById('weekControls'),
    weekLegend: document.getElementById('weekLegend'),
    peopleView: document.getElementById('peopleView'),
    personForm: document.getElementById('personForm'),
    personName: document.getElementById('personName'),
    personRole: document.getElementById('personRole'),
    personEmail: document.getElementById('personEmail'),
    personIsMainShooter: document.getElementById('personIsMainShooter'),
    personPhone: document.getElementById('personPhone'),
    personCarReg: document.getElementById('personCarReg'),
    personFormError: document.getElementById('personFormError'),
    peopleTableBody: document.getElementById('peopleTableBody'),
    viewAdminBtn: document.getElementById('viewAdminBtn'),
    adminView: document.getElementById('adminView'),
    adminTabClientsBtn: document.getElementById('adminTabClientsBtn'),
    adminTabKitUsageBtn: document.getElementById('adminTabKitUsageBtn'),
    adminTabBlockedDaysBtn: document.getElementById('adminTabBlockedDaysBtn'),
    adminTabNeedsPrepBtn: document.getElementById('adminTabNeedsPrepBtn'),
    clientsView: document.getElementById('clientsView'),
    clientForm: document.getElementById('clientForm'),
    clientName: document.getElementById('clientName'),
    clientLogo: document.getElementById('clientLogo'),
    clientFormError: document.getElementById('clientFormError'),
    clientsTableBody: document.getElementById('clientsTableBody'),
    kitUsagePanel: document.getElementById('kitUsagePanel'),
    kitUsageTitle: document.getElementById('kitUsageTitle'),
    kitUsageList: document.getElementById('kitUsageList'),
    kitUsagePageView: document.getElementById('kitUsagePageView'),
    kitUsagePrevMonth: document.getElementById('kitUsagePrevMonth'),
    kitUsageThisMonth: document.getElementById('kitUsageThisMonth'),
    kitUsageNextMonth: document.getElementById('kitUsageNextMonth'),
    kitUsagePageMonthLabel: document.getElementById('kitUsagePageMonthLabel'),
    kitUsagePageSummary: document.getElementById('kitUsagePageSummary'),
    kitUsagePageTableBody: document.getElementById('kitUsagePageTableBody'),
    blockedDaysView: document.getElementById('blockedDaysView'),
    blockedDayForm: document.getElementById('blockedDayForm'),
    blockedDayDate: document.getElementById('blockedDayDate'),
    blockedDayReason: document.getElementById('blockedDayReason'),
    blockedDayFormError: document.getElementById('blockedDayFormError'),
    blockedDaysTableBody: document.getElementById('blockedDaysTableBody'),
    needsPrepView: document.getElementById('needsPrepView'),
    needsPrepTableBody: document.getElementById('needsPrepTableBody'),
    authGate: document.getElementById('authGate'),
    appRoot: document.getElementById('appRoot'),
    googleSignInBtn: document.getElementById('googleSignInBtn'),
    authError: document.getElementById('authError'),
    currentUserLabel: document.getElementById('currentUserLabel'),
    signOutBtn: document.getElementById('signOutBtn'),
  };

  function mondayOf(date) {
    const d = new Date(date);
    const day = d.getDay(); // 0=Sun..6=Sat
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function isoDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDays(date, n) {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    return d;
  }

  async function apiGet(path) {
    const res = await fetch(path, { credentials: 'include' });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'Request failed');
    return json.data;
  }

  async function apiPost(path, body) {
    const res = await fetch(path, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'fetch' },
      body: JSON.stringify(body || {}),
    });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'Request failed');
    return json.data;
  }

  async function apiPostForm(path, formData) {
    const res = await fetch(path, {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-Requested-With': 'fetch' },
      body: formData,
    });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'Request failed');
    return json.data;
  }

  function buildWeekSkeleton() {
    el.weekGrid.innerHTML = '';
    const todayIso = isoDate(new Date());

    const gutterHeader = document.createElement('div');
    gutterHeader.className = 'time-gutter-header';
    el.weekGrid.appendChild(gutterHeader);

    for (let i = 0; i < 5; i++) {
      const d = addDays(state.weekStart, i);
      const dIso = isoDate(d);
      const blocked = state.blockedDaysByDate[dIso];
      const isPast = dIso < todayIso;
      const header = document.createElement('div');
      header.className = 'day-header' + (dIso === todayIso ? ' is-today' : '') + (blocked ? ' is-blocked' : '') + (isPast ? ' is-past' : '');
      header.innerHTML = `${DAY_NAMES[i]}<span class="day-date">${d.getDate()}</span>`;

      const lockBtn = document.createElement('button');
      lockBtn.type = 'button';
      lockBtn.className = 'day-lock-btn';
      lockBtn.title = blocked ? `Blocked: ${blocked.reason || 'no reason given'} (click to unblock)` : 'Block this day for bookings';
      lockBtn.textContent = blocked ? '🔒' : '🔓';
      lockBtn.addEventListener('click', (e) => onDayLockClick(dIso, e));
      header.appendChild(lockBtn);
      if (blocked) {
        const reasonEl = document.createElement('span');
        reasonEl.className = 'day-blocked-reason';
        reasonEl.textContent = blocked.reason || 'Blocked';
        header.appendChild(reasonEl);
      }

      const unavailBadge = buildUnavailableBadge(dIso);
      if (unavailBadge) header.appendChild(unavailBadge);

      el.weekGrid.appendChild(header);
    }

    const gutter = document.createElement('div');
    gutter.className = 'time-gutter';
    gutter.style.height = `${(GRID_END_HOUR - GRID_START_HOUR) * PX_PER_HOUR}px`;
    for (let h = GRID_START_HOUR; h <= GRID_END_HOUR; h++) {
      const label = document.createElement('span');
      label.className = 'hour-label';
      label.style.top = `${(h - GRID_START_HOUR) * PX_PER_HOUR}px`;
      label.textContent = `${h}:00`;
      gutter.appendChild(label);
    }
    el.weekGrid.appendChild(gutter);

    for (let i = 0; i < 5; i++) {
      const col = document.createElement('div');
      const colDate = addDays(state.weekStart, i);
      const colIso = isoDate(colDate);
      col.className = 'day-column' + (colIso === todayIso ? ' is-today' : '') + (state.blockedDaysByDate[colIso] ? ' is-blocked' : '') + (colIso < todayIso ? ' is-past' : '');
      col.dataset.dayIndex = String(i);
      col.style.height = `${(GRID_END_HOUR - GRID_START_HOUR) * PX_PER_HOUR}px`;
      col.addEventListener('click', (e) => {
        if (e.target === col) onDayColumnClick(i);
      });
      el.weekGrid.appendChild(col);
    }
  }

  function timeToOffsetPx(dateObj) {
    const hours = dateObj.getHours() + dateObj.getMinutes() / 60;
    const clamped = Math.min(Math.max(hours, GRID_START_HOUR), GRID_END_HOUR);
    return (clamped - GRID_START_HOUR) * PX_PER_HOUR;
  }

  function buildBlockChecklistRow(booking, fieldKey, label, naFieldKey) {
    const row = document.createElement('label');
    row.className = 'b-checklist-item';
    const isNa = naFieldKey ? !!booking[naFieldKey] : false;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = isNa ? false : !!booking[fieldKey];
    checkbox.disabled = isNa;
    checkbox.addEventListener('click', (e) => e.stopPropagation());
    checkbox.addEventListener('change', async () => {
      checkbox.disabled = true;
      try {
        await apiPost(`api/bookings_update.php?id=${booking.id}`, { [fieldKey]: checkbox.checked });
        await loadWeek();
      } catch (err) {
        checkbox.checked = !checkbox.checked;
        checkbox.disabled = false;
        alert(err.message);
      }
    });

    const labelText = document.createElement('span');
    labelText.className = 'b-checklist-label';
    labelText.textContent = isNa ? `${label} (not required)` : label;

    row.appendChild(checkbox);
    row.appendChild(labelText);

    if (isNa) {
      return row;
    }

    const url = booking[fieldKey + '_url'];
    if (url) {
      const linkEl = document.createElement('a');
      linkEl.className = 'b-checklist-link';
      linkEl.href = url;
      linkEl.target = '_blank';
      linkEl.rel = 'noopener';
      linkEl.title = 'Open in Google Drive';
      linkEl.textContent = '🔗';
      linkEl.addEventListener('click', (e) => e.stopPropagation());
      row.appendChild(linkEl);
    }

    const byName = booking[fieldKey] ? booking[fieldKey + '_by'] : null;
    if (byName) {
      const byEl = document.createElement('span');
      byEl.className = 'b-checklist-by';
      byEl.style.backgroundColor = colorForName(byName);
      byEl.textContent = initialsForName(byName);
      byEl.title = byName;
      row.appendChild(byEl);
    }
    return row;
  }

  function layoutDayBookings(items) {
    items.sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs);
    let columns = [];
    let cluster = [];
    let clusterEnd = -Infinity;

    const finalizeCluster = () => {
      const numCols = columns.length;
      for (const it of cluster) it.totalCols = numCols;
    };

    for (const it of items) {
      if (it.startMs >= clusterEnd) {
        finalizeCluster();
        columns = [];
        cluster = [];
        clusterEnd = -Infinity;
      }
      let col = columns.findIndex((endMs) => endMs <= it.startMs);
      if (col === -1) {
        col = columns.length;
        columns.push(it.endMs);
      } else {
        columns[col] = it.endMs;
      }
      it.col = col;
      cluster.push(it);
      clusterEnd = Math.max(clusterEnd, it.endMs);
    }
    finalizeCluster();
    return items;
  }

  // Every day from one date to another, as YYYY-MM-DD.
  function datesBetween(from, to) {
    const dates = [];
    const d = new Date(from + 'T00:00:00');
    const last = new Date(to + 'T00:00:00');
    while (d <= last && dates.length < 400) {
      dates.push(isoDate(d));
      d.setDate(d.getDate() + 1);
    }
    return dates;
  }
  function bookingDates(booking) {
    return datesBetween(booking.start_datetime.slice(0, 10), booking.end_datetime.slice(0, 10));
  }
  // A booking over several days, one slot a day: its start to end time each
  // day. If the end time isn't after the start time, the first day runs to
  // midnight and the last from midnight.
  function bookingDaySlots(booking) {
    const dates = bookingDates(booking);
    const startTime = booking.start_datetime.slice(11, 16);
    const endTime = booking.end_datetime.slice(11, 16);
    return dates.map((date, i) => {
      const fits = endTime > startTime;
      const from = fits || i === 0 ? startTime : '00:00';
      const to = fits || i === dates.length - 1 ? endTime : '23:59';
      return { start: new Date(`${date}T${from}`), end: new Date(`${date}T${to}`) };
    });
  }

  function renderBookings() {
    const columns = el.weekGrid.querySelectorAll('.day-column');
    columns.forEach((c) => { c.querySelectorAll('.booking-block').forEach((b) => b.remove()); });

    const byDay = [[], [], [], [], []];
    for (const booking of applyFilters(state.bookings)) {
      for (const { start, end } of bookingDaySlots(booking)) {
        const dayIndex = dayIndexFor(start);
        if (dayIndex === null) continue;
        byDay[dayIndex].push({ booking, start, end, startMs: start.getTime(), endMs: end.getTime() });
      }
    }

    for (let dayIndex = 0; dayIndex < 5; dayIndex++) {
      for (const item of layoutDayBookings(byDay[dayIndex])) {
        renderBookingBlock(item, columns[dayIndex]);
      }
    }
  }

  function renderBookingBlock(layoutItem, columnEl) {
    const { booking, start, end, col, totalCols } = layoutItem;
    const top = timeToOffsetPx(start);
    const bottom = timeToOffsetPx(end);
    const height = Math.max(bottom - top, 20);
    const colWidthPct = 100 / totalCols;

    const block = document.createElement('div');
    block.className = `booking-block status-${booking.status}` + (booking.client_logo_path ? ' has-logo' : '');
    block.style.top = `${top}px`;
    block.style.height = `${height}px`;
    block.style.left = `calc(${col * colWidthPct}% + 4px)`;
    block.style.width = `calc(${colWidthPct}% - 8px)`;

    const statusEl = document.createElement('span');
    statusEl.className = 'b-status';
    statusEl.textContent = STATUS_LABELS[booking.status] || booking.status;

    const titleEl = document.createElement('span');
    titleEl.className = 'b-title';
    titleEl.textContent = (booking.booking_type === 'install' ? '🔧 ' : '') + booking.title;

    const metaEl = document.createElement('span');
    metaEl.className = 'b-meta';
    const names = booking.attendees.map((a) => a.name).join(', ');
    metaEl.textContent = `${formatTime(start)}–${formatTime(end)}${names ? ' · ' + names : ''}`;

    const requiredItems = activeRequiredChecklistItems(booking);
    const prepDone = requiredItems.filter((item) => booking['checklist_' + item.key]).length;
    const prepEl = document.createElement('span');
    prepEl.className = 'b-prep' + (prepDone === requiredItems.length ? ' complete' : '');
    prepEl.textContent = `Prep ${prepDone}/${requiredItems.length}`;

    let noSyncEl = null;
    if (booking.skip_calendar_sync) {
      noSyncEl = document.createElement('span');
      noSyncEl.className = 'b-no-sync';
      noSyncEl.textContent = '🔕 Not synced';
      noSyncEl.title = 'This booking is not pushed to Google Calendar (already added manually)';
    }

    const checklistEl = document.createElement('div');
    checklistEl.className = 'b-checklist';
    checklistEl.addEventListener('click', (e) => e.stopPropagation());
    const checklistHeader = document.createElement('div');
    checklistHeader.className = 'b-checklist-header';
    checklistHeader.textContent = 'Pre-production checklist';
    checklistEl.appendChild(checklistHeader);
    for (const item of CHECKLIST_ITEMS) {
      if (item.hasNotRequired && booking['checklist_' + item.key + '_na']) continue;
      checklistEl.appendChild(buildBlockChecklistRow(booking, 'checklist_' + item.key, item.label));
    }

    const attendeesEl = document.createElement('div');
    attendeesEl.className = 'b-attendees';
    for (const attendee of booking.attendees) {
      attendeesEl.appendChild(buildAvatarEl(attendee.name, 'avatar-lg', attendee.id));
    }

    let clientLogoEl = null;
    if (booking.client_logo_path) {
      clientLogoEl = document.createElement('img');
      clientLogoEl.className = 'b-client-logo';
      clientLogoEl.src = booking.client_logo_path;
      clientLogoEl.alt = booking.client_name || 'Client';
      clientLogoEl.title = booking.client_name || '';
    }

    let bookedByEl = null;
    if (booking.created_by_name) {
      bookedByEl = document.createElement('span');
      bookedByEl.className = 'b-booked-by';
      bookedByEl.textContent = `Booked by ${booking.created_by_name}`;
    }

    block.appendChild(statusEl);
    block.appendChild(titleEl);
    block.appendChild(metaEl);
    block.appendChild(prepEl);
    if (noSyncEl) block.appendChild(noSyncEl);
    block.appendChild(checklistEl);
    block.appendChild(attendeesEl);
    if (clientLogoEl) block.appendChild(clientLogoEl);
    if (bookedByEl) block.appendChild(bookedByEl);
    block.addEventListener('click', (e) => {
      e.stopPropagation();
      openEditModal(booking);
    });

    columnEl.appendChild(block);
  }

  function dayIndexFor(date) {
    const diffDays = Math.floor((stripTime(date) - state.weekStart) / 86400000);
    return diffDays >= 0 && diffDays < 5 ? diffDays : null;
  }

  function stripTime(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function formatTime(date) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function updateWeekLabel() {
    const end = addDays(state.weekStart, 4);
    const fmt = (d) => d.toLocaleDateString([], { day: 'numeric', month: 'short' });
    const fmtWithYear = (d) => d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
    el.weekLabel.textContent = `${fmt(state.weekStart)} – ${fmt(end)}`;
    el.printHeader.innerHTML = `
      <div class="doc-print-masthead week-print-masthead">
        <div class="doc-print-masthead-text">
          <h1>Week of ${fmtWithYear(state.weekStart)} – ${fmtWithYear(end)}</h1>
        </div>
        <img class="doc-print-masthead-logo" src="fuzzy-duck-logo.png" alt="Fuzzy Duck">
      </div>`;
  }

  function updateWeekTally() {
    const total = state.bookings.length;
    const confirmed = state.bookings.filter((b) => b.status === 'confirmed').length;
    const pencil = total - confirmed;
    if (total === 0) {
      el.weekTally.textContent = 'Nothing booked this week yet — grab a pencil';
    } else {
      el.weekTally.textContent = `${total} booking${total === 1 ? '' : 's'} this week · ${pencil} pencil · ${confirmed} confirmed`;
    }
  }

  const AVATAR_COLORS = [
    '#e07a5f', '#3d5a80', '#81b29a', '#c08a2e', '#9b5de5', '#00a896', '#d64550', '#4a6fa5',
    '#2a9d8f', '#e76f51', '#6d597a', '#457b9d', '#b56576', '#588157', '#bc6c25', '#7209b7',
  ];
  const personColorById = {};

  async function loadPersonColors() {
    const all = await apiGet('api/people_list.php?include_inactive=1');
    const sorted = all.slice().sort((a, b) => a.id - b.id);
    sorted.forEach((p, i) => {
      personColorById[p.id] = AVATAR_COLORS[i % AVATAR_COLORS.length];
    });
  }

  function colorForPerson(id, name) {
    if (id != null && personColorById[id]) return personColorById[id];
    return colorForName(name);
  }

  function initialsForName(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function setChecklistBy(el, name) {
    if (name) {
      el.textContent = initialsForName(name);
      el.title = name;
      el.classList.remove('hidden');
    } else {
      el.textContent = '';
      el.removeAttribute('title');
      el.classList.add('hidden');
    }
  }

  function colorForName(name) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    return AVATAR_COLORS[hash % AVATAR_COLORS.length];
  }

  function updateWeekPeopleSummary() {
    const daysByPerson = {};
    for (const booking of state.bookings) {
      if (booking.status === 'cancelled') continue;
      for (const attendee of booking.attendees) {
        if (!daysByPerson[attendee.id]) daysByPerson[attendee.id] = new Set();
        for (const dateStr of bookingDates(booking)) daysByPerson[attendee.id].add(dateStr);
      }
    }

    el.peopleSummaryList.innerHTML = '';
    if (state.people.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'people-summary-empty';
      empty.textContent = 'No people yet.';
      el.peopleSummaryList.appendChild(empty);
      return;
    }

    for (const person of state.people) {
      const count = daysByPerson[person.id] ? daysByPerson[person.id].size : 0;
      const row = document.createElement('div');
      row.className = 'people-summary-row';

      const avatar = document.createElement('span');
      avatar.className = 'psr-avatar';
      avatar.style.backgroundColor = colorForPerson(person.id, person.name);
      avatar.textContent = initialsForName(person.name);

      const info = document.createElement('span');
      info.className = 'psr-info';

      const name = document.createElement('span');
      name.className = 'psr-name';
      name.textContent = person.name;
      info.appendChild(name);

      if (person.role) {
        const role = document.createElement('span');
        role.className = 'psr-role';
        role.textContent = person.role;
        info.appendChild(role);
      }

      const badge = document.createElement('span');
      badge.className = 'psr-count' + (count === 0 ? ' zero' : '');
      badge.textContent = String(count);

      row.appendChild(avatar);
      row.appendChild(info);
      row.appendChild(badge);
      el.peopleSummaryList.appendChild(row);
    }
  }

  async function loadWeek() {
    updateWeekLabel();
    buildWeekSkeleton();
    const data = await apiGet(`api/bookings_list.php?week_start=${isoDate(state.weekStart)}`);
    state.bookings = data.bookings;
    renderBookings();
    updateWeekTally();
    updateWeekPeopleSummary();
    await loadKitUsage();
  }

  const KIT_LABELS = { fuzzy_duck: 'Fuzzy Duck kit', mark: "Mark's kit", tom: "Tom's kit" };

  async function loadKitUsage() {
    const monthDate = addDays(state.weekStart, 3); // mid-week, avoids month-boundary ambiguity
    const monthStr = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
    const data = await apiGet(`api/kit_usage.php?month=${monthStr}`);
    const monthLabel = monthDate.toLocaleDateString([], { month: 'long', year: 'numeric' });
    el.kitUsageTitle.textContent = `Kit usage · ${monthLabel}`;
    el.kitUsageList.innerHTML = '';
    for (const key of ['fuzzy_duck', 'mark', 'tom']) {
      const row = document.createElement('div');
      row.className = 'kit-usage-row';
      const label = document.createElement('span');
      label.textContent = KIT_LABELS[key];
      const count = document.createElement('span');
      count.className = 'kit-usage-count';
      count.textContent = `${data.counts[key] || 0} day${data.counts[key] === 1 ? '' : 's'}`;
      row.appendChild(label);
      row.appendChild(count);
      el.kitUsageList.appendChild(row);
    }
  }

  function currentMonthStr(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }

  function applyFilters(bookings) {
    return bookings.filter((b) => {
      if (state.filters.personId && !b.attendees.some((a) => String(a.id) === state.filters.personId)) return false;
      if (state.filters.clientId && String(b.client_id || '') !== state.filters.clientId) return false;
      if (state.filters.kit && b.kit_source !== state.filters.kit) return false;
      return true;
    });
  }

  async function loadMonth() {
    const monthStr = state.monthStr || currentMonthStr(new Date());
    state.monthStr = monthStr;
    const monthDate = new Date(monthStr + '-01T00:00:00');
    el.monthLabel.textContent = monthDate.toLocaleDateString([], { month: 'long', year: 'numeric' });
    const data = await apiGet(`api/bookings_month_list.php?month=${monthStr}`);
    state.monthBookings = data.bookings;
    renderMonthGrid(monthDate);
  }

  function shiftMonth(delta) {
    const [y, m] = (state.monthStr || currentMonthStr(new Date())).split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    state.monthStr = currentMonthStr(d);
    loadMonth();
  }

  function renderMonthGrid(monthDate) {
    el.monthGrid.innerHTML = '';
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const todayIso = isoDate(new Date());

    for (const name of DAY_NAMES) {
      const header = document.createElement('div');
      header.className = 'month-day-header';
      header.textContent = name;
      el.monthGrid.appendChild(header);
    }

    const bookingsByDate = {};
    for (const booking of applyFilters(state.monthBookings)) {
      for (const dateIso of bookingDates(booking)) {
        (bookingsByDate[dateIso] = bookingsByDate[dateIso] || []).push(booking);
      }
    }

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      const weekday = dateObj.getDay(); // 0=Sun..6=Sat
      if (weekday >= 1 && weekday <= 5) cells.push(dateObj);
    }
    if (cells.length) {
      const startCol = cells[0].getDay() - 1; // Mon=0..Fri=4
      for (let i = 0; i < startCol; i++) cells.unshift(null);
      while (cells.length % 5 !== 0) cells.push(null);
    }

    for (const dateObj of cells) {
      const cell = document.createElement('div');
      if (!dateObj) {
        cell.className = 'month-cell is-empty';
        el.monthGrid.appendChild(cell);
        continue;
      }
      const dateIso = isoDate(dateObj);
      const blocked = state.blockedDaysByDate[dateIso];
      cell.className = 'month-cell' + (dateIso === todayIso ? ' is-today' : '') + (blocked ? ' is-blocked' : '');
      cell.addEventListener('click', (e) => {
        if (e.target !== cell) return;
        if (blocked) {
          alert(`This day is blocked for bookings${blocked.reason ? ': ' + blocked.reason : ''}.`);
          return;
        }
        openAddModal(dateObj);
      });

      const dateLabel = document.createElement('div');
      dateLabel.className = 'month-cell-date';
      dateLabel.textContent = String(dateObj.getDate());
      cell.appendChild(dateLabel);

      if (blocked) {
        const reasonEl = document.createElement('div');
        reasonEl.className = 'day-blocked-reason';
        reasonEl.textContent = blocked.reason || 'Blocked';
        cell.appendChild(reasonEl);
      }

      const unavailBadge = buildUnavailableBadge(dateIso);
      if (unavailBadge) cell.appendChild(unavailBadge);

      for (const booking of (bookingsByDate[dateIso] || [])) {
        const pill = document.createElement('div');
        pill.className = `month-pill status-${booking.status}`;
        pill.textContent = (booking.booking_type === 'install' ? '🔧 ' : '') + booking.title;
        pill.title = booking.title;
        pill.addEventListener('click', (e) => { e.stopPropagation(); openEditModal(booking); });
        cell.appendChild(pill);
      }

      el.monthGrid.appendChild(cell);
    }
  }

  async function loadKitUsagePage() {
    const monthStr = state.kitUsagePageMonth || currentMonthStr(new Date());
    state.kitUsagePageMonth = monthStr;
    const data = await apiGet(`api/kit_usage.php?month=${monthStr}`);
    const monthDate = new Date(monthStr + '-01T00:00:00');
    el.kitUsagePageMonthLabel.textContent = monthDate.toLocaleDateString([], { month: 'long', year: 'numeric' });

    el.kitUsagePageSummary.innerHTML = '';
    for (const key of ['fuzzy_duck', 'mark', 'tom']) {
      const tile = document.createElement('div');
      tile.className = 'kupsummary-tile';
      const count = document.createElement('span');
      count.className = 'kupsummary-count';
      count.textContent = data.counts[key] || 0;
      const label = document.createElement('span');
      label.className = 'kupsummary-label';
      label.textContent = `${KIT_LABELS[key]} — days`;
      tile.appendChild(count);
      tile.appendChild(label);
      el.kitUsagePageSummary.appendChild(tile);
    }

    el.kitUsagePageTableBody.innerHTML = '';
    if (data.entries.length === 0) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 4;
      cell.textContent = 'No bookings this month.';
      cell.style.color = 'var(--muted)';
      row.appendChild(cell);
      el.kitUsagePageTableBody.appendChild(row);
      return;
    }
    for (const entry of data.entries) {
      const row = document.createElement('tr');
      const start = new Date(entry.start_datetime.replace(' ', 'T'));

      const dateCell = document.createElement('td');
      dateCell.textContent = start.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });

      const titleCell = document.createElement('td');
      titleCell.textContent = entry.title;

      const kitCell = document.createElement('td');
      kitCell.textContent = KIT_LABELS[entry.kit_source] || entry.kit_source;

      const statusCell = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = `status-pill ${entry.status === 'confirmed' ? 'active' : 'inactive'}`;
      pill.textContent = entry.status === 'confirmed' ? 'Confirmed' : 'Pencil';
      statusCell.appendChild(pill);

      row.appendChild(dateCell);
      row.appendChild(titleCell);
      row.appendChild(kitCell);
      row.appendChild(statusCell);
      el.kitUsagePageTableBody.appendChild(row);
    }
  }

  function shiftKitUsagePageMonth(delta) {
    const monthStr = state.kitUsagePageMonth || currentMonthStr(new Date());
    const d = new Date(monthStr + '-01T00:00:00');
    d.setMonth(d.getMonth() + delta);
    state.kitUsagePageMonth = currentMonthStr(d);
    loadKitUsagePage();
  }

  async function loadPeople() {
    state.people = await apiGet('api/people_list.php');
    el.fieldAttendees.innerHTML = '';
    el.filterPerson.innerHTML = '<option value="">All people</option>';
    for (const p of state.people) {
      const opt = document.createElement('option');
      opt.value = String(p.id);
      opt.textContent = p.name;
      el.fieldAttendees.appendChild(opt);
      el.filterPerson.appendChild(opt.cloneNode(true));
    }
    if (state.bookings.length || state.people.length) updateWeekPeopleSummary();
  }

  async function loadClients() {
    state.clients = await apiGet('api/clients_list.php');
    el.fieldClient.innerHTML = '';
    el.filterClient.innerHTML = '<option value="">All clients</option>';
    const noneOpt = document.createElement('option');
    noneOpt.value = '';
    noneOpt.textContent = '— None —';
    el.fieldClient.appendChild(noneOpt);
    for (const c of state.clients) {
      const opt = document.createElement('option');
      opt.value = String(c.id);
      opt.textContent = c.name;
      el.fieldClient.appendChild(opt);
      el.filterClient.appendChild(opt.cloneNode(true));
    }
  }

  function onFilterChange() {
    state.filters.personId = el.filterPerson.value;
    state.filters.clientId = el.filterClient.value;
    state.filters.kit = el.filterKit.value;
    const active = !!(state.filters.personId || state.filters.clientId || state.filters.kit);
    el.clearFiltersBtn.classList.toggle('hidden', !active);
    if (state.currentView === 'month') {
      renderMonthGrid(new Date((state.monthStr || currentMonthStr(new Date())) + '-01T00:00:00'));
    } else {
      renderBookings();
      updateWeekTally();
    }
  }

  function clearFilters() {
    state.filters = { personId: '', clientId: '', kit: '' };
    el.filterPerson.value = '';
    el.filterClient.value = '';
    el.filterKit.value = '';
    onFilterChange();
  }

  async function refreshBookings() {
    await loadWeek();
    if (state.currentView === 'month') {
      await loadMonth();
    }
    if (state.currentView === 'admin' && state.adminSubView === 'needsPrep') {
      await loadNeedsPrepTable();
    }
  }

  function findLoadedBooking(id) {
    return state.bookings.find((b) => b.id === id) || state.monthBookings.find((b) => b.id === id);
  }

  async function loadBlockedDays() {
    const rows = await apiGet('api/blocked_days_list.php');
    state.blockedDaysByDate = {};
    for (const row of rows) {
      state.blockedDaysByDate[row.day] = row;
    }
  }

  async function loadUnavailability() {
    const rows = await apiGet('api/person_unavailable_list.php');
    state.unavailableByDate = {};
    for (const row of rows) {
      (state.unavailableByDate[row.day] = state.unavailableByDate[row.day] || []).push(row);
    }
  }

  async function loadRecurringUnavailability() {
    state.recurringUnavailability = await apiGet('api/person_recurring_unavailable_list.php');
  }

  function isoWeekdayOf(dateObj) {
    const jsDay = dateObj.getDay();
    return jsDay === 0 ? 7 : jsDay;
  }

  function mondayOfIso(dateIso) {
    const d = new Date(dateIso + 'T00:00:00');
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return d;
  }

  function recurringRuleMatchesDate(rule, dateIso) {
    const interval = rule.interval_weeks || 1;
    if (interval <= 1) return true;
    if (!rule.anchor_date) return true;
    const weeksBetween = Math.round((mondayOfIso(dateIso) - mondayOfIso(rule.anchor_date)) / (7 * 86400000));
    return ((weeksBetween % interval) + interval) % interval === 0;
  }

  function unavailableEntriesForDate(dateIso) {
    const explicit = state.unavailableByDate[dateIso] || [];
    const weekday = isoWeekdayOf(new Date(dateIso + 'T00:00:00'));
    const recurring = state.recurringUnavailability
      .filter((r) => r.weekday === weekday && recurringRuleMatchesDate(r, dateIso))
      .map((r) => ({ person_id: r.person_id, person_name: r.person_name, period: r.period, reason: r.reason, recurring: true }));
    return explicit.concat(recurring);
  }

  async function onDayLockClick(dateIso, e) {
    e.stopPropagation();
    const existing = state.blockedDaysByDate[dateIso];
    if (existing) {
      if (!confirm(`Unblock ${dateIso}? (${existing.reason || 'no reason given'})`)) return;
      await apiPost(`api/blocked_days_delete.php?id=${existing.id}`);
    } else {
      const reason = prompt(`Block ${dateIso} for bookings — reason (e.g. "PAT testing, kit in office"):`);
      if (reason === null) return;
      try {
        await apiPost('api/blocked_days_create.php', { day: dateIso, reason });
      } catch (err) {
        alert(err.message);
        return;
      }
    }
    await loadBlockedDays();
    await refreshBookings();
  }

  async function loadBlockedDaysTable() {
    const rows = await apiGet('api/blocked_days_list.php');
    el.blockedDaysTableBody.innerHTML = '';
    if (rows.length === 0) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 3;
      cell.textContent = 'No blocked days.';
      cell.style.color = 'var(--muted)';
      row.appendChild(cell);
      el.blockedDaysTableBody.appendChild(row);
      return;
    }
    for (const bd of rows) {
      const row = document.createElement('tr');

      const dateCell = document.createElement('td');
      const d = new Date(bd.day + 'T00:00:00');
      dateCell.textContent = d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

      const reasonCell = document.createElement('td');
      reasonCell.textContent = bd.reason || '';

      const actionsCell = document.createElement('td');
      actionsCell.className = 'actions';
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.textContent = 'Unblock';
      removeBtn.addEventListener('click', async () => {
        await apiPost(`api/blocked_days_delete.php?id=${bd.id}`);
        await loadBlockedDays();
        await loadBlockedDaysTable();
        await refreshBookings();
      });
      actionsCell.appendChild(removeBtn);

      row.appendChild(dateCell);
      row.appendChild(reasonCell);
      row.appendChild(actionsCell);
      el.blockedDaysTableBody.appendChild(row);
    }
  }

  async function loadNeedsPrepTable() {
    const data = await apiGet('api/bookings_needs_prep.php');
    el.needsPrepTableBody.innerHTML = '';
    if (data.bookings.length === 0) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 5;
      cell.textContent = 'Nothing outstanding — every upcoming booking is fully prepped.';
      cell.className = 'muted-note';
      row.appendChild(cell);
      el.needsPrepTableBody.appendChild(row);
      return;
    }
    for (const booking of data.bookings) {
      const row = document.createElement('tr');
      row.className = 'clickable-row';
      row.addEventListener('click', () => openEditModal(booking));

      const dateCell = document.createElement('td');
      const start = new Date(booking.start_datetime.replace(' ', 'T'));
      dateCell.textContent = start.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

      const titleCell = document.createElement('td');
      titleCell.textContent = booking.title;

      const clientCell = document.createElement('td');
      clientCell.textContent = booking.client_name || '';

      const statusCell = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = `prep-status-pill status-${booking.status}`;
      pill.textContent = STATUS_LABELS[booking.status] || booking.status;
      statusCell.appendChild(pill);

      const missingCell = document.createElement('td');
      missingCell.className = 'needs-prep-missing';
      const missing = activeRequiredChecklistItems(booking).filter((item) => !booking['checklist_' + item.key]).map((item) => item.label);
      if (booking.ra_unsigned) missing.push('Risk Assessment not signed off');
      missingCell.textContent = missing.join(', ');

      row.appendChild(dateCell);
      row.appendChild(titleCell);
      row.appendChild(clientCell);
      row.appendChild(statusCell);
      row.appendChild(missingCell);
      el.needsPrepTableBody.appendChild(row);
    }
  }

  function hideBlockedDayFormError() {
    el.blockedDayFormError.classList.add('hidden');
  }

  function showBlockedDayFormError(message) {
    el.blockedDayFormError.textContent = message;
    el.blockedDayFormError.classList.remove('hidden');
  }

  async function onBlockedDayFormSubmit(e) {
    e.preventDefault();
    hideBlockedDayFormError();
    try {
      await apiPost('api/blocked_days_create.php', {
        day: el.blockedDayDate.value,
        reason: el.blockedDayReason.value.trim(),
      });
      el.blockedDayForm.reset();
      await loadBlockedDays();
      await loadBlockedDaysTable();
      await refreshBookings();
    } catch (err) {
      showBlockedDayFormError(err.message);
    }
  }

  function onDayColumnClick(dayIndex) {
    const date = addDays(state.weekStart, dayIndex);
    if (state.blockedDaysByDate[isoDate(date)]) {
      const reason = state.blockedDaysByDate[isoDate(date)].reason;
      alert(`This day is blocked for bookings${reason ? ': ' + reason : ''}.`);
      return;
    }
    openAddModal(date);
  }

  function updateLocationMapsLink() {
    const value = el.fieldLocation.value.trim();
    if (value) {
      el.fieldLocationMapsLink.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(value);
      el.fieldLocationMapsLink.classList.remove('hidden');
    } else {
      el.fieldLocationMapsLink.classList.add('hidden');
    }
  }

  function updateWhat3WordsLink() {
    const value = el.fieldWhat3Words.value.trim().replace(/^\/+/, '');
    if (value) {
      el.fieldWhat3WordsLink.href = 'https://what3words.com/' + encodeURIComponent(value);
      el.fieldWhat3WordsLink.classList.remove('hidden');
    } else {
      el.fieldWhat3WordsLink.classList.add('hidden');
    }
  }

  function updateShootPrepFolderLink() {
    const value = el.fieldShootPrepFolderUrl.value.trim();
    if (value) {
      el.fieldShootPrepFolderLink.href = value;
      el.fieldShootPrepFolderLink.classList.remove('hidden');
    } else {
      el.fieldShootPrepFolderLink.classList.add('hidden');
    }
  }

  function updateChecklistUrlLink(item) {
    const input = el['fieldChecklist' + item.elKey + 'Url'];
    const link = el['fieldChecklist' + item.elKey + 'UrlLink'];
    const value = input.value.trim();
    if (value) {
      link.href = value;
      link.classList.remove('hidden');
    } else {
      link.classList.add('hidden');
    }
  }

  function showKitForType() {
    const install = el.fieldBookingType.value === 'install';
    el.fieldKitSource.closest('label').classList.toggle('hidden', install);
    document.getElementById('fieldPrepFolderLabel').textContent = `${install ? 'Install' : 'Shoot'} Prep folder (Google Drive)`;
    document.getElementById('fieldPrepFolderLinkText').textContent = `Open ${install ? 'Install' : 'Shoot'} Prep folder`;
  }

  function updateCallSheetNaState() {
    const na = el.fieldChecklistCallSheetNa.checked;
    if (na) {
      el.fieldChecklistCallSheet.checked = false;
      setChecklistBy(el.fieldChecklistCallSheetBy, null);
    }
    el.fieldChecklistCallSheet.disabled = na;
    el.fieldChecklistCallSheetUrl.disabled = na;
    el.fieldChecklistCallSheetUrl.value = na ? '' : el.fieldChecklistCallSheetUrl.value;
    updateChecklistUrlLink(CHECKLIST_ITEMS.find((item) => item.key === 'call_sheet'));
  }

  function updateShotListNaState() {
    const na = el.fieldChecklistShotListNa.checked;
    if (na) {
      el.fieldChecklistShotList.checked = false;
      setChecklistBy(el.fieldChecklistShotListBy, null);
    }
    el.fieldChecklistShotList.disabled = na;
    el.fieldChecklistShotListUrl.disabled = na;
    el.fieldChecklistShotListUrl.value = na ? '' : el.fieldChecklistShotListUrl.value;
    updateChecklistUrlLink(CHECKLIST_ITEMS.find((item) => item.key === 'shot_list'));
  }

  function openAllAttachedDocuments() {
    const docs = CHECKLIST_ITEMS
      .map((item) => ({ label: item.label, url: el['fieldChecklist' + item.elKey + 'Url'].value.trim() }))
      .filter((d) => d.url);
    if (!docs.length) {
      alert('No documents attached to this booking yet.');
      return;
    }
    if (docs.length === 1) {
      window.open(docs[0].url, '_blank', 'noopener');
      return;
    }
    // Browsers only allow one window.open() per click to bypass the popup
    // blocker — looping through several silently drops all but the first.
    // List them instead so each open is its own genuine click.
    const isHidden = el.openAllDocsList.classList.contains('hidden');
    if (!isHidden) {
      el.openAllDocsList.classList.add('hidden');
      return;
    }
    el.openAllDocsList.innerHTML = docs.map((d) =>
      `<a href="${d.url.replace(/"/g, '&quot;')}" target="_blank" rel="noopener">&#128279; ${csEscapeHtml(d.label)}</a>`
    ).join('');
    el.openAllDocsList.classList.remove('hidden');
  }

  // Download all paperwork: the call sheet, risk assessment and shot list
  // (unless marked not required) in one print, each on its own page, plus a
  // page listing any Drive links — saved as a single PDF from the print
  // dialog. Each document is loaded into its editor out of sight, rendered as
  // it prints on its own, then closed again.
  async function downloadAllPaperwork() {
    const booking = state.editingBooking;
    if (!booking) return;
    const btn = el.downloadAllDocsBtn;
    const label = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = 'Gathering paperwork…';
    document.body.classList.add('gathering-docs');
    try {
      let callSheet = '';
      if (!booking.checklist_call_sheet_na) {
        await openCallSheet(booking);
        callSheet = renderCallSheetPrintHtml();
        closeCallSheet();
      }
      await openRiskAssessment(booking);
      let risk = renderRiskAssessmentPrintHtml();
      if (raIsDrone()) risk += `<div style="break-before:page;">${renderDroneRiskAssessmentPrintHtml()}</div>`;
      closeRiskAssessment();
      let shots = '';
      if (!booking.checklist_shot_list_na) {
        await openShotList(booking);
        shots = renderShotListPrintHtml();
        closeShotList();
      }
      const links = CHECKLIST_ITEMS
        .map((item) => ({ label: item.label, url: booking['checklist_' + item.key + '_url'] }))
        .filter((d) => d.url);
      const linksHtml = links.length || booking.shoot_prep_folder_url
        ? `<h2 class="doc-all-links-title">Attached documents — ${csEscapeHtml(booking.title)}</h2>
          <ul class="doc-all-links">${booking.shoot_prep_folder_url ? `<li><strong>${booking.booking_type === 'install' ? 'Install' : 'Shoot'} Prep folder:</strong> ${csEscapeHtml(booking.shoot_prep_folder_url)}</li>` : ''}
          ${links.map((d) => `<li><strong>${csEscapeHtml(d.label)}:</strong> ${csEscapeHtml(d.url)}</li>`).join('')}</ul>`
        : '';
      document.body.classList.remove('gathering-docs');
      triggerDocumentPrint(el.callSheetPrintArea, callSheet, [[el.shotListPrintArea, shots], [el.riskAssessmentPrintArea, risk + linksHtml]], docFileName(booking, 'Paperwork'));
    } catch (err) {
      showFormError(err.message);
    } finally {
      document.body.classList.remove('gathering-docs');
      btn.disabled = false;
      btn.innerHTML = label;
    }
  }

  let conflictCheckTimer = null;
  function scheduleConflictCheck() {
    clearTimeout(conflictCheckTimer);
    conflictCheckTimer = setTimeout(checkForConflicts, 350);
  }

  // The End date box, or the booking's one date if that's empty.
  function lastBookingDate() {
    return el.fieldEndDate.value || el.fieldDate.value;
  }

  async function checkForConflicts() {
    const attendeeIds = Array.from(el.fieldAttendees.selectedOptions).map((o) => Number(o.value));
    if (attendeeIds.length === 0 || !el.fieldDate.value || !el.fieldStart.value || !el.fieldEnd.value) {
      el.conflictWarning.classList.add('hidden');
      return;
    }
    const payload = {
      start_datetime: `${el.fieldDate.value}T${el.fieldStart.value}`,
      end_datetime: `${lastBookingDate()}T${el.fieldEnd.value}`,
      attendee_ids: attendeeIds,
      exclude_booking_id: state.editingId,
    };
    let data;
    try {
      data = await apiPost('api/check_conflicts.php', payload);
    } catch (err) {
      return; // silent — this is a convenience check, not critical path
    }
    const days = datesBetween(el.fieldDate.value, lastBookingDate());
    const unavailable = days.flatMap((date) => unavailableEntriesForDate(date)
      .filter((u) => attendeeIds.includes(u.person_id) &&
        unavailabilityOverlapsTime(u.period, el.fieldStart.value, el.fieldEnd.value))
      .map((u) => ({ ...u, onDate: date })));

    if (!data.conflicts.length && !unavailable.length) {
      el.conflictWarning.classList.add('hidden');
      return;
    }
    el.conflictWarning.innerHTML = '';
    if (data.conflicts.length) {
      const title = document.createElement('span');
      title.className = 'cw-title';
      title.textContent = `Possible double-booking (${data.conflicts.length}):`;
      el.conflictWarning.appendChild(title);
      for (const c of data.conflicts) {
        const start = new Date(c.start_datetime.replace(' ', 'T'));
        const end = new Date(c.end_datetime.replace(' ', 'T'));
        const item = document.createElement('span');
        item.className = 'cw-item';
        item.textContent = `${c.person_name} is already on "${c.booking_title}" ${formatTime(start)}–${formatTime(end)}`;
        el.conflictWarning.appendChild(item);
      }
    }
    if (unavailable.length) {
      const title = document.createElement('span');
      title.className = 'cw-title';
      title.textContent = `Marked unavailable (${unavailable.length}):`;
      el.conflictWarning.appendChild(title);
      const periodPhrase = { all_day: 'this day', am: 'this morning', pm: 'this afternoon' };
      for (const u of unavailable) {
        const item = document.createElement('span');
        item.className = 'cw-item';
        const onDay = days.length > 1 ? ` (${new Date(u.onDate + 'T00:00:00').toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })})` : '';
        item.textContent = `${u.person_name} is unavailable ${periodPhrase[u.period]}${onDay}${u.reason ? ': ' + u.reason : ''}`;
        el.conflictWarning.appendChild(item);
      }
    }
    el.conflictWarning.classList.remove('hidden');
  }

  function unavailabilityOverlapsTime(period, startTime, endTime) {
    if (period === 'all_day') return true;
    if (period === 'am') return startTime < '12:00';
    return endTime > '12:00';
  }

  function openAddModal(date) {
    state.editingId = null;
    state.editingBooking = null;
    el.modalTitle.textContent = 'New Film/Install booking';
    el.bookingForm.reset();
    el.fieldBookingType.value = 'film';
    el.fieldDate.value = isoDate(date);
    el.fieldEndDate.value = '';
    el.fieldEndDate.min = el.fieldDate.value;
    el.fieldStart.value = '09:00';
    el.fieldEnd.value = '17:00';
    el.fieldClient.value = '';
    el.fieldJobNumber.value = '';
    updateJobHint();
    el.fieldKitSource.value = 'fuzzy_duck';
    showKitForType();
    updateLocationMapsLink();
    updateWhat3WordsLink();
    updateShootPrepFolderLink();
    for (const item of CHECKLIST_ITEMS) {
      el['fieldChecklist' + item.elKey].checked = false;
      el['fieldChecklist' + item.elKey + 'Url'].value = '';
      setChecklistBy(el['fieldChecklist' + item.elKey + 'By'], null);
      updateChecklistUrlLink(item);
    }
    el.fieldChecklistShotListNa.checked = false;
    updateShotListNaState();
    el.fieldChecklistCallSheetNa.checked = false;
    updateCallSheetNaState();
    el.openAllDocsBtn.classList.add('hidden');
    el.openAllDocsList.classList.add('hidden');
    el.downloadAllDocsBtn.classList.add('hidden');
    el.fieldSkipCalendarSync.checked = false;
    el.deleteBookingBtn.classList.add('hidden');
    el.confirmBookingBtn.classList.add('hidden');
    el.unconfirmBookingBtn.classList.add('hidden');
    el.emailConfirmationBtn.classList.add('hidden');
    el.openCallSheetBtn.classList.remove('hidden');
    el.openShotListBtn.classList.remove('hidden');
    el.openRiskAssessmentBtn.classList.remove('hidden');
    el.formError.classList.add('hidden');
    document.querySelectorAll('.doc-open-error').forEach((n) => n.remove());
    el.syncResults.classList.add('hidden');
    el.conflictWarning.classList.add('hidden');
    el.modalBackdrop.classList.remove('hidden');
  }

  function openEditModal(booking) {
    state.editingId = booking.id;
    state.editingBooking = booking;
    el.modalTitle.textContent = booking.title;
    el.fieldBookingType.value = booking.booking_type || 'film';
    const start = new Date(booking.start_datetime.replace(' ', 'T'));
    const end = new Date(booking.end_datetime.replace(' ', 'T'));
    el.fieldTitle.value = booking.title;
    el.fieldDate.value = isoDate(start);
    el.fieldEndDate.value = isoDate(end) !== isoDate(start) ? isoDate(end) : '';
    el.fieldEndDate.min = el.fieldDate.value;
    el.fieldStart.value = pad2(start.getHours()) + ':' + pad2(start.getMinutes());
    el.fieldEnd.value = pad2(end.getHours()) + ':' + pad2(end.getMinutes());
    el.fieldLocation.value = booking.location || '';
    el.fieldWhat3Words.value = booking.what3words || '';
    el.fieldShootPrepFolderUrl.value = booking.shoot_prep_folder_url || '';
    el.fieldClient.value = booking.client_id ? String(booking.client_id) : '';
    el.fieldJobNumber.value = booking.synergist_job_number ? String(Number(booking.synergist_job_number.split('/').pop())) : '';
    updateJobHint();
    el.fieldKitSource.value = booking.kit_source || 'fuzzy_duck';
    showKitForType();
    updateLocationMapsLink();
    updateWhat3WordsLink();
    updateShootPrepFolderLink();
    el.fieldNotes.value = booking.notes || '';
    for (const item of CHECKLIST_ITEMS) {
      const done = !!booking['checklist_' + item.key];
      el['fieldChecklist' + item.elKey].checked = done;
      el['fieldChecklist' + item.elKey + 'Url'].value = booking['checklist_' + item.key + '_url'] || '';
      setChecklistBy(el['fieldChecklist' + item.elKey + 'By'], done ? booking['checklist_' + item.key + '_by'] : null);
      updateChecklistUrlLink(item);
    }
    el.fieldChecklistShotListNa.checked = !!booking.checklist_shot_list_na;
    updateShotListNaState();
    el.fieldChecklistCallSheetNa.checked = !!booking.checklist_call_sheet_na;
    updateCallSheetNaState();
    const anyDocUrl = CHECKLIST_ITEMS.some((item) => booking['checklist_' + item.key + '_url']);
    el.openAllDocsBtn.classList.toggle('hidden', !anyDocUrl);
    el.downloadAllDocsBtn.classList.remove('hidden');
    el.openAllDocsList.classList.add('hidden');
    el.fieldSkipCalendarSync.checked = !!booking.skip_calendar_sync;
    const attendeeIds = new Set(booking.attendees.map((a) => a.id));
    for (const opt of el.fieldAttendees.options) {
      opt.selected = attendeeIds.has(Number(opt.value));
    }
    el.deleteBookingBtn.classList.remove('hidden');
    el.deleteBookingBtn.textContent = booking.status === 'confirmed' ? 'Cancel booking' : 'Delete';
    el.confirmBookingBtn.classList.toggle('hidden', booking.status !== 'pencil');
    el.unconfirmBookingBtn.classList.toggle('hidden', booking.status !== 'confirmed');
    el.emailConfirmationBtn.classList.toggle('hidden', booking.status !== 'confirmed');
    el.openCallSheetBtn.classList.remove('hidden');
    el.openShotListBtn.classList.remove('hidden');
    el.openRiskAssessmentBtn.classList.remove('hidden');
    el.formError.classList.add('hidden');
    document.querySelectorAll('.doc-open-error').forEach((n) => n.remove());
    el.syncResults.classList.add('hidden');
    el.conflictWarning.classList.add('hidden');
    el.modalBackdrop.classList.remove('hidden');
    scheduleConflictCheck();
  }

  // Synergist job box: suggestions are live jobs from Job Health
  // ("12422 · MATH127 Guinness World Records"); only the number is saved.
  let liveJobs = [];
  async function loadLiveJobs() {
    try {
      const res = await fetch('api/jobs_lookup.php', { credentials: 'same-origin' });
      const data = await res.json();
      liveJobs = (data.data && data.data.jobs) || [];
      el.jobOptions.innerHTML = liveJobs.map((j) => {
        const n = String(Number(String(j.job_number).split('/').pop()));
        return `<option value="${n} · ${String(j.title || '').replace(/"/g, '&quot;')}">${j.client_name ? String(j.client_name).replace(/</g, '&lt;') : ''}</option>`;
      }).join('');
      updateJobHint();
    } catch (e) { /* the box still takes a typed number */ }
  }

  function updateJobHint() {
    const n = el.fieldJobNumber.value.trim().split(' ')[0];
    const job = liveJobs.find((j) => String(Number(String(j.job_number).split('/').pop())) === n);
    el.fieldJobHint.textContent = !n
      ? (el.fieldBookingType.value === 'install'
        ? 'Puts confirmed installs on Job Health\'s schedule against this job\'s Install phase, if it has one.'
        : 'Puts confirmed shoots on Job Health\'s schedule against this job\'s Filming phase.')
      : job ? `✓ ${job.title}${job.client_name ? ` · ${job.client_name}` : ''}`
      : (/^\d+$/.test(n) ? 'Not a live job in Synergist — check the number' : 'Use the job number, e.g. 12422');
  }

  function closeModal() {
    el.modalBackdrop.classList.add('hidden');
    state.editingId = null;
    state.editingBooking = null;
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function showFormError(message) {
    el.formError.textContent = message;
    el.formError.classList.remove('hidden');
  }

  async function onFormSubmit(e) {
    e.preventDefault();
    try {
      const data = await saveBookingForm();
      closeModal();
      await refreshBookings();
      const failures = (data.sync_results || []).filter((r) => r.status === 'error');
      if (failures.length) {
        alert('Booking saved, but some calendar updates failed:\n' +
          failures.map((r) => `${r.person}: ${r.error}`).join('\n'));
      }
    } catch (err) {
      showFormError(err.message);
    }
  }

  // Open a booking's call sheet, shot list or risk assessment from the form.
  // A new booking is saved first (so the document is attached to it), then
  // reopened as a saved booking with the document on top.
  async function openBookingDoc(openDoc, btn) {
    if (state.editingBooking) { openDoc(state.editingBooking); return; }
    if (!el.bookingForm.reportValidity()) return;
    // Why it can't be saved yet, right under the button pressed (the form's
    // own error line is at the bottom, out of sight).
    const note = btn.parentElement.querySelector('.doc-open-error') || btn.insertAdjacentElement('afterend', Object.assign(document.createElement('p'), { className: 'doc-open-error form-error' }));
    note.textContent = '';
    try {
      const data = await saveBookingForm();
      state.weekStart = mondayOf(new Date(el.fieldDate.value + 'T00:00:00'));
      await refreshBookings();
      const booking = findLoadedBooking(data.id);
      if (!booking) { closeModal(); return; }
      openEditModal(booking);
      openDoc(booking);
    } catch (err) {
      note.textContent = `Save the booking first — ${err.message}`;
      showFormError(err.message);
    }
  }

  // Saves the booking form (new or existing); throws with the reason if not.
  async function saveBookingForm() {
    const attendeeIds = Array.from(el.fieldAttendees.selectedOptions).map((o) => Number(o.value));
    if (attendeeIds.length === 0) {
      throw new Error('Select at least one attendee.');
    }
    if (lastBookingDate() < el.fieldDate.value) {
      throw new Error('The end date is before the start date.');
    }
    const payload = {
      booking_type: el.fieldBookingType.value,
      title: el.fieldTitle.value.trim(),
      location: el.fieldLocation.value.trim(),
      what3words: el.fieldWhat3Words.value.trim(),
      shoot_prep_folder_url: el.fieldShootPrepFolderUrl.value.trim(),
      client_id: el.fieldClient.value ? Number(el.fieldClient.value) : null,
      synergist_job_number: el.fieldJobNumber.value.trim().split(' ')[0],
      kit_source: el.fieldKitSource.value,
      notes: el.fieldNotes.value.trim(),
      start_datetime: `${el.fieldDate.value}T${el.fieldStart.value}`,
      end_datetime: `${lastBookingDate()}T${el.fieldEnd.value}`,
      attendee_ids: attendeeIds,
      skip_calendar_sync: el.fieldSkipCalendarSync.checked,
    };
    for (const item of CHECKLIST_ITEMS) {
      payload['checklist_' + item.key] = el['fieldChecklist' + item.elKey].checked;
      payload['checklist_' + item.key + '_url'] = el['fieldChecklist' + item.elKey + 'Url'].value.trim();
    }
    payload.checklist_shot_list_na = el.fieldChecklistShotListNa.checked;
    payload.checklist_call_sheet_na = el.fieldChecklistCallSheetNa.checked;

    return state.editingId
      ? apiPost(`api/bookings_update.php?id=${state.editingId}`, payload)
      : apiPost('api/bookings_create.php', payload);
  }

  function showSyncResults(results) {
    el.syncResults.innerHTML = '';
    for (const r of results) {
      const row = document.createElement('div');
      const label = document.createElement('span');
      label.textContent = r.person;
      const status = document.createElement('span');
      status.className = r.status === 'error' ? 'sync-error' : 'sync-ok';
      status.textContent = r.status === 'error' ? `Failed: ${r.error}` : 'Synced to calendar';
      row.appendChild(label);
      row.appendChild(status);
      el.syncResults.appendChild(row);
    }
    el.syncResults.classList.remove('hidden');
  }

  async function onConfirmClick() {
    if (!state.editingId) return;
    el.confirmBookingBtn.disabled = true;
    try {
      const data = await apiPost(`api/bookings_confirm.php?id=${state.editingId}`);
      await refreshBookings();
      const updated = findLoadedBooking(state.editingId);
      if (updated) openEditModal(updated);
      showSyncResults(data.results);
    } catch (err) {
      showFormError(err.message);
    } finally {
      el.confirmBookingBtn.disabled = false;
    }
  }

  async function onEmailConfirmationClick() {
    if (!state.editingId) return;
    state.emailPreviewKind = 'booking';
    state.emailPreviewBookingId = state.editingId;
    el.emailConfirmationBtn.disabled = true;
    el.emailPreviewError.classList.add('hidden');
    try {
      const data = await apiGet(`api/bookings_email_preview.php?id=${state.editingId}`);
      if (!data.recipients.length) {
        alert('This booking has no attendees to email.');
        return;
      }
      el.emailPreviewRecipients.textContent = 'To: ' + data.recipients.map((r) => `${r.name} <${r.email}>`).join(', ');
      el.emailPreviewSubject.textContent = 'Subject: ' + data.subject;
      el.emailPreviewFrame.srcdoc = data.html;
      el.sendEmailPreviewBtn.disabled = false;
      el.emailPreviewBackdrop.classList.remove('hidden');
    } catch (err) {
      alert(err.message);
    } finally {
      el.emailConfirmationBtn.disabled = false;
    }
  }

  async function onEmailCallSheetClick() {
    if (!state.callSheetBooking) return;
    state.emailPreviewKind = 'call_sheet';
    state.emailPreviewBookingId = state.callSheetBooking.id;
    el.emailCallSheetBtn.disabled = true;
    el.emailPreviewError.classList.add('hidden');
    try {
      const data = await apiGet(`api/call_sheet_email_preview.php?booking_id=${state.callSheetBooking.id}`);
      if (!data.recipients.length) {
        alert('No crew/client rows on this call sheet have an email address yet.');
        return;
      }
      el.emailPreviewRecipients.textContent = 'To: ' + data.recipients.map((r) => `${r.name} <${r.email}>`).join(', ');
      el.emailPreviewSubject.textContent = 'Subject: ' + data.subject;
      el.emailPreviewFrame.srcdoc = data.html;
      el.sendEmailPreviewBtn.disabled = false;
      el.emailPreviewBackdrop.classList.remove('hidden');
    } catch (err) {
      alert(err.message);
    } finally {
      el.emailCallSheetBtn.disabled = false;
    }
  }

  function closeEmailPreview() {
    el.emailPreviewBackdrop.classList.add('hidden');
    el.emailPreviewFrame.srcdoc = '';
  }

  async function onSendEmailPreviewClick() {
    if (!state.emailPreviewBookingId) return;
    el.sendEmailPreviewBtn.disabled = true;
    el.emailPreviewError.classList.add('hidden');
    try {
      const endpoint = state.emailPreviewKind === 'call_sheet'
        ? `api/call_sheet_email_send.php?booking_id=${state.emailPreviewBookingId}`
        : `api/bookings_email_confirmation.php?id=${state.emailPreviewBookingId}`;
      const noun = state.emailPreviewKind === 'call_sheet' ? 'Call sheet' : 'Confirmation';
      const data = await apiPost(endpoint);
      const failures = (data.email_results || []).filter((r) => r.status === 'error');
      closeEmailPreview();
      if (failures.length) {
        alert(`Some ${noun.toLowerCase()} emails failed to send:\n` +
          failures.map((r) => `${r.person}: ${r.error}`).join('\n'));
      } else {
        alert(`${noun} email sent to ${data.email_results.length} recipient${data.email_results.length === 1 ? '' : 's'}.`);
      }
    } catch (err) {
      el.emailPreviewError.textContent = err.message;
      el.emailPreviewError.classList.remove('hidden');
    } finally {
      el.sendEmailPreviewBtn.disabled = false;
    }
  }

  const CS_PERSON_FIELDS = [
    { key: 'name', placeholder: 'Name' },
    { key: 'title', placeholder: 'Title' },
    { key: 'contact', placeholder: 'Contact number' },
    { key: 'email', placeholder: 'Email' },
    { key: 'call_time', placeholder: 'Call time', type: 'time', flex: '0 0 110px' },
  ];
  // The production crew also has each person's car reg (from People; delete
  // it on the row if it isn't wanted).
  const CS_CREW_FIELDS = [...CS_PERSON_FIELDS, { key: 'reg', placeholder: 'Car reg', flex: '0 0 100px' }];
  const CS_CREW_KEYS = CS_CREW_FIELDS.map((f) => f.key);

  // Typing or changing a crew name that's in People fills in their number
  // and reg, where those are still blank.
  function fillCrewFromPeople(row) {
    const name = (row.querySelector('[data-key="name"]').value || '').trim().toLowerCase();
    const person = (state.csPeople || []).find((p) => p.name.trim().toLowerCase() === name);
    if (!person) return;
    const contact = row.querySelector('[data-key="contact"]');
    const reg = row.querySelector('[data-key="reg"]');
    if (contact && !contact.value.trim() && person.phone) contact.value = person.phone;
    if (reg && !reg.value.trim() && person.car_reg) reg.value = person.car_reg;
  }

  function buildCrewRow(values) {
    buildCallSheetFieldRow(el.csProductionRows, CS_CREW_FIELDS, values);
    const row = el.csProductionRows.lastElementChild;
    row.querySelector('[data-key="name"]').addEventListener('change', () => fillCrewFromPeople(row));
  }

  // Images on a document (call sheet or risk assessment), printed at the end:
  // [{src (a shrunk JPEG as a data URL), caption}].
  // 'drone' is the drone risk assessment's own set (flight maps etc.).
  const docImages = { cs: [], ra: [], drone: [] };
  const DOC_IMAGE_BOXES = { cs: 'csImages', ra: 'raImages', drone: 'raDroneImages' };

  function renderDocImages(kind) {
    const box = document.getElementById(DOC_IMAGE_BOXES[kind]);
    box.innerHTML = '';
    docImages[kind].forEach((img, i) => {
      const item = document.createElement('div');
      item.className = 'doc-image-item';
      const pic = document.createElement('img');
      pic.src = img.src;
      pic.alt = img.caption || 'Image';
      const caption = document.createElement('input');
      caption.type = 'text';
      caption.placeholder = 'Caption (optional)';
      caption.value = img.caption || '';
      caption.addEventListener('input', () => { img.caption = caption.value; });
      const tools = document.createElement('div');
      tools.className = 'doc-image-tools';
      const mk = (label, title, fn, disabled) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'cs-remove-row';
        b.textContent = label;
        b.title = title;
        b.disabled = !!disabled;
        b.addEventListener('click', fn);
        tools.appendChild(b);
      };
      mk('↑', 'Move up', () => { docImages[kind].splice(i - 1, 0, docImages[kind].splice(i, 1)[0]); renderDocImages(kind); }, i === 0);
      mk('↓', 'Move down', () => { docImages[kind].splice(i + 1, 0, docImages[kind].splice(i, 1)[0]); renderDocImages(kind); }, i === docImages[kind].length - 1);
      mk('Remove', 'Remove this image', () => { docImages[kind].splice(i, 1); renderDocImages(kind); });
      item.appendChild(pic);
      item.appendChild(caption);
      item.appendChild(tools);
      box.appendChild(item);
    });
  }

  // Shrinks a picked image to at most 1600px on its longest side as a JPEG,
  // so documents stay small enough to save and print quickly.
  function shrinkImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error(`Couldn't read ${file.name}`));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error(`${file.name} isn't an image this browser can open`));
        img.onload = () => {
          const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.naturalWidth * scale);
          canvas.height = Math.round(img.naturalHeight * scale);
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function addDocImageFiles(kind, input) {
    const files = Array.from(input.files || []);
    input.value = '';
    for (const file of files) {
      if (docImages[kind].length >= 20) { alert('Up to 20 images per document.'); break; }
      try {
        docImages[kind].push({ src: await shrinkImage(file), caption: '' });
      } catch (err) {
        alert(err.message);
      }
    }
    renderDocImages(kind);
  }

  function docImagesForSave(kind) {
    return docImages[kind].map((img) => ({ src: img.src, caption: (img.caption || '').trim() }));
  }

  function docImagesPrintHtml(kind) {
    const imgs = docImagesForSave(kind);
    if (!imgs.length) return '';
    return `
      <div class="cs-print-box doc-print-images">
        <div class="cs-print-box-title">IMAGES</div>
        <div class="cs-print-box-body">${imgs.map((img) => `
          <figure class="doc-print-image">
            <img src="${img.src}" alt="${csEscapeHtml(img.caption || 'Image')}">
            ${img.caption ? `<figcaption>${csEscapeHtml(img.caption)}</figcaption>` : ''}
          </figure>`).join('')}
        </div>
      </div>`;
  }

  // The default Fuzzy Duck kit: put it in as the first equipment line, or
  // save the current "Fuzzy Duck" line as the default.
  function csDefaultKitNote(text) {
    const note = document.getElementById('csDefaultKitNote');
    note.textContent = text;
    note.classList.toggle('hidden', !text);
  }

  function addDefaultKitLine() {
    const kit = state.csDefaultKit;
    if (!kit || !String(kit.items || '').trim()) {
      csDefaultKitNote('No default Fuzzy Duck kit saved yet — list the kit on a "Fuzzy Duck" line, then press "Save Fuzzy Duck line as the default kit".');
      return;
    }
    buildCallSheetFieldRow(el.csEquipmentRows, CS_EQUIPMENT_FIELDS, { supplier: kit.supplier || 'Fuzzy Duck', items: kit.items });
    el.csEquipmentRows.prepend(el.csEquipmentRows.lastElementChild);
    csDefaultKitNote('Fuzzy Duck kit added as the first line — save the call sheet to keep it.');
  }

  async function saveDefaultKitLine() {
    const rows = collectCallSheetRows(el.csEquipmentRows, ['supplier', 'items']);
    const line = rows.find((r) => /fuzzy\s*duck/i.test(r.supplier)) || null;
    if (!line) {
      csDefaultKitNote('Add a line with "Fuzzy Duck" as the supplier and the kit listed, then try again.');
      return;
    }
    try {
      const data = await apiPost('api/doc_settings.php', { default_fd_kit: line });
      state.csDefaultKit = data.default_fd_kit;
      csDefaultKitNote('Saved as the default Fuzzy Duck kit. New call sheets on Fuzzy Duck kit start with it.');
    } catch (err) {
      csDefaultKitNote(`Couldn't save: ${err.message}`);
    }
  }

  const CS_EQUIPMENT_FIELDS = [
    { key: 'supplier', placeholder: 'Supplier', flex: '0 0 160px' },
    { key: 'items', placeholder: 'Equipment (one per line)', type: 'textarea', flex: '1' },
  ];
  const CS_SCHEDULE_FIELDS = [
    { key: 'time', placeholder: 'Time (e.g. 08:30 - 09:00)', flex: '0 0 180px' },
    { key: 'description', placeholder: 'Activity', flex: '1' },
  ];

  function buildCallSheetFieldRow(container, fields, values) {
    const row = document.createElement('div');
    row.className = 'callsheet-row';
    for (const f of fields) {
      const input = f.type === 'textarea' ? document.createElement('textarea') : document.createElement('input');
      if (f.type !== 'textarea') input.type = f.type || 'text';
      else input.rows = 2;
      input.placeholder = f.placeholder;
      input.dataset.key = f.key;
      input.value = (values && values[f.key]) || '';
      input.style.flex = f.flex || '1';
      row.appendChild(input);
    }
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'cs-remove-row';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => row.remove());
    row.appendChild(removeBtn);
    container.appendChild(row);
  }

  function collectCallSheetRows(container, keys) {
    return Array.from(container.querySelectorAll('.callsheet-row')).map((row) => {
      const obj = {};
      for (const key of keys) {
        const input = row.querySelector(`[data-key="${key}"]`);
        obj[key] = input ? input.value.trim() : '';
      }
      return obj;
    }).filter((obj) => Object.values(obj).some((v) => v));
  }

  function formatLastSaved(ms) {
    return new Date(ms).toLocaleString([], { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  // doc is 'callSheet' or 'riskAssessment'; ms is null when never saved.
  function setLastSaved(doc, ms) {
    state[`${doc}LastSaved`] = ms;
    el[`${doc}SavedNote`].textContent = ms ? `Last saved ${formatLastSaved(ms)}` : 'Not saved yet';
  }

  function lastSavedPrintHtml(doc) {
    const ms = state[`${doc}LastSaved`];
    return ms ? `<p class="doc-print-last-saved">Last saved ${csEscapeHtml(formatLastSaved(ms))}</p>` : '';
  }

  async function openCallSheet(booking) {
    state.callSheetBooking = booking;
    el.callSheetTitle.textContent = booking.title;
    el.callSheetError.classList.add('hidden');
    setLastSaved('callSheet', null);
    el.csWeatherError.classList.add('hidden');
    el.csHospitalError.classList.add('hidden');
    el.csHospitalCandidates.classList.add('hidden');
    el.csHospitalCandidates.innerHTML = '';
    el.csUseHospitalBtn.classList.add('hidden');
    el.callSheetBackdrop.classList.remove('hidden');
    el.csCopyFromNote.classList.add('hidden');
    loadCallSheetCopyOptions(booking.id);
    try {
      const data = await apiGet(`api/call_sheet_get.php?booking_id=${booking.id}`);
      state.callSheetBooking = data.booking;
      el.callSheetTitle.textContent = data.booking.title;
      el.csShootDateRow.classList.toggle('hidden', !state.standaloneDocType);
      if (state.standaloneDocType) {
        el.csShootDate.value = data.booking.start_datetime.slice(0, 10);
        el.csLocation.value = data.booking.location || '';
        el.csWhat3Words.value = data.booking.what3words || '';
      }
      el.csDayInfo.value = data.day_info || '';
      document.getElementById('csGeneralNotes').value = data.general_notes || '';
      state.csPeople = data.people || [];
      state.csDefaultKit = data.default_kit || null;
      csDefaultKitNote('');
      docImages.cs = (data.images || []).map((img) => ({ src: img.src, caption: img.caption || '' }));
      renderDocImages('cs');
      el.csLocationContactName.value = data.location_contact_name || '';
      el.csLocationContactPhone.value = data.location_contact_phone || '';
      el.csParkingNotes.value = data.parking_notes || '';
      el.csWeatherSummary.value = data.weather_summary || '';
      el.csWeatherIcons.value = data.weather_icons ? JSON.stringify(data.weather_icons) : '';
      el.csWeatherLocation.value = data.weather_location || '';
      el.csWeatherLocationOverride.value = data.weather_location_override || '';
      el.csSunriseSunset.value = data.sunrise_sunset || '';
      updateWeatherLocationNote();
      renderWeatherIconPreview(data.weather_icons, data.weather_summary);
      el.csNearestAe.value = data.nearest_ae || '';
      setLastSaved('callSheet', data.updated_at ? data.updated_at * 1000 : null);
      el.csLocationMap.value = data.location_map || '';
      if (data.location_map) {
        el.csLocationMapPreview.src = data.location_map;
        el.csLocationMapPreview.classList.remove('hidden');
      } else {
        el.csLocationMapPreview.classList.add('hidden');
      }

      el.csProductionRows.innerHTML = '';
      for (const row of data.production_crew) buildCrewRow(row);
      el.csClientRows.innerHTML = '';
      for (const row of data.client_contacts) buildCallSheetFieldRow(el.csClientRows, CS_PERSON_FIELDS, row);
      el.csEquipmentRows.innerHTML = '';
      for (const row of data.equipment) buildCallSheetFieldRow(el.csEquipmentRows, CS_EQUIPMENT_FIELDS, row);
      el.csScheduleRows.innerHTML = '';
      for (const row of data.schedule) buildCallSheetFieldRow(el.csScheduleRows, CS_SCHEDULE_FIELDS, row);
    } catch (err) {
      el.callSheetError.textContent = err.message;
      el.callSheetError.classList.remove('hidden');
    }
  }

  async function loadCallSheetCopyOptions(bookingId) {
    el.csCopyFromSelect.innerHTML = '<option value="">— Select a shoot —</option>';
    try {
      const data = await apiGet(`api/call_sheets_list.php?exclude_booking_id=${bookingId}`);
      for (const cs of data.call_sheets) {
        const date = new Date(cs.start_datetime.replace(' ', 'T')).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
        const opt = document.createElement('option');
        opt.value = cs.booking_id;
        opt.textContent = `${cs.title} — ${date}`;
        el.csCopyFromSelect.appendChild(opt);
      }
    } catch (err) {
      // Leave the select at just its placeholder option.
    }
  }

  async function onCopyFromCallSheetClick() {
    const sourceBookingId = el.csCopyFromSelect.value;
    if (!sourceBookingId) return;
    el.callSheetError.classList.add('hidden');
    el.csCopyFromBtn.disabled = true;
    try {
      const data = await apiGet(`api/call_sheet_get.php?booking_id=${sourceBookingId}`);
      el.csParkingNotes.value = data.parking_notes || '';
      el.csNearestAe.value = data.nearest_ae || '';
      el.csProductionRows.innerHTML = '';
      for (const row of data.production_crew) buildCrewRow(row);
      el.csClientRows.innerHTML = '';
      for (const row of data.client_contacts) buildCallSheetFieldRow(el.csClientRows, CS_PERSON_FIELDS, row);
      el.csEquipmentRows.innerHTML = '';
      for (const row of data.equipment) buildCallSheetFieldRow(el.csEquipmentRows, CS_EQUIPMENT_FIELDS, row);
      el.csScheduleRows.innerHTML = '';
      for (const row of data.schedule) buildCallSheetFieldRow(el.csScheduleRows, CS_SCHEDULE_FIELDS, row);
      el.csCopyFromNote.classList.remove('hidden');
    } catch (err) {
      el.callSheetError.textContent = err.message;
      el.callSheetError.classList.remove('hidden');
    } finally {
      el.csCopyFromBtn.disabled = false;
    }
  }

  function closeCallSheet() {
    if (state.standaloneDocType) {
      location.href = `documents.html?type=${state.standaloneDocType}`;
      return;
    }
    el.callSheetBackdrop.classList.add('hidden');
    state.callSheetBooking = null;
  }

  async function saveCallSheet() {
    if (!state.callSheetBooking) return;
    el.callSheetError.classList.add('hidden');
    el.saveCallSheetBtn.disabled = true;
    try {
      await apiPost(`api/call_sheet_save.php?booking_id=${state.callSheetBooking.id}`, {
        day_info: el.csDayInfo.value.trim(),
        general_notes: document.getElementById('csGeneralNotes').value.trim(),
        images: docImagesForSave('cs'),
        location_contact_name: el.csLocationContactName.value.trim(),
        location_contact_phone: el.csLocationContactPhone.value.trim(),
        parking_notes: el.csParkingNotes.value.trim(),
        weather_summary: el.csWeatherSummary.value.trim(),
        weather_icons: el.csWeatherIcons.value ? JSON.parse(el.csWeatherIcons.value) : null,
        weather_location: el.csWeatherLocation.value.trim(),
        weather_location_override: el.csWeatherLocationOverride.value.trim(),
        sunrise_sunset: el.csSunriseSunset.value.trim(),
        nearest_ae: el.csNearestAe.value.trim(),
        location_map: el.csLocationMap.value,
        production_crew: collectCallSheetRows(el.csProductionRows, CS_CREW_KEYS),
        client_contacts: collectCallSheetRows(el.csClientRows, ['name', 'title', 'contact', 'email', 'call_time']),
        equipment: collectCallSheetRows(el.csEquipmentRows, ['supplier', 'items']),
        schedule: collectCallSheetRows(el.csScheduleRows, ['time', 'description']),
      });
      if (state.standaloneDocType) {
        await apiPost(`api/standalone_doc_update.php?id=${state.callSheetBooking.id}`, {
          date: el.csShootDate.value,
          location: el.csLocation.value.trim(),
          what3words: el.csWhat3Words.value.trim(),
        });
      }
      setLastSaved('callSheet', Date.now());
    } catch (err) {
      el.callSheetError.textContent = err.message;
      el.callSheetError.classList.remove('hidden');
    } finally {
      el.saveCallSheetBtn.disabled = false;
    }
  }

  async function geocodeLocation(locationText, purposeLabel) {
    const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationText)}&countrycodes=gb&limit=1&format=json`);
    let geoResults = await geoRes.json();
    if (!geoResults.length) {
      const postcodeMatch = locationText.match(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/i);
      if (postcodeMatch) {
        const pcRes = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(postcodeMatch[0])}&countrycodes=gb&limit=1&format=json`);
        geoResults = await pcRes.json();
      }
    }
    if (!geoResults.length) {
      throw new Error(`Couldn't find "${locationText}" for a ${purposeLabel} — check the spelling, or try adding just the postcode to the booking's location, or type it in manually.`);
    }
    return {
      latitude: geoResults[0].lat,
      longitude: geoResults[0].lon,
      displayName: geoResults[0].display_name || '',
    };
  }

  function haversineMiles(lat1, lon1, lat2, lon2) {
    const R = 3958.8;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  async function findNearestHospital(locationText) {
    const { latitude, longitude } = await geocodeLocation(locationText, 'hospital lookup');
    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);
    // Many real hospitals with a full A&E (e.g. Stepping Hill) simply have no
    // "emergency" tag at all in OSM — it's an opt-in tag mappers often skip,
    // not a reliable "this hospital has no A&E" signal. Filtering it out
    // entirely silently drops real, nearby A&Es. So: fetch all hospitals,
    // only hard-exclude ones OSM explicitly says have no emergency care, and
    // let the person choose from the nearest few with a confidence label.
    const query = `[out:json][timeout:25];(node["amenity"="hospital"](around:60000,${lat},${lon});way["amenity"="hospital"](around:60000,${lat},${lon}););out center tags;`;
    // The public Overpass servers often time out (504) or rate-limit (429)
    // under load, so fall through to a mirror and then one retry of the main
    // server after a short pause before giving up.
    const overpassMirrors = [
      'https://overpass-api.de/api/interpreter',
      'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
      'https://overpass-api.de/api/interpreter',
    ];
    let data = null;
    let lastError = 'Could not reach the hospital lookup service';
    for (const [i, url] of overpassMirrors.entries()) {
      if (i === overpassMirrors.length - 1) await new Promise((r) => setTimeout(r, 3000));
      try {
        const res = await fetch(url, { method: 'POST', body: query });
        if (res.ok) {
          data = await res.json();
          break;
        }
        lastError = `Hospital lookup service returned an error (${res.status})`;
      } catch (err) {
        // Network/CORS failure on this mirror — try the next one.
      }
    }
    if (!data) {
      throw new Error(`${lastError} — try again shortly, or add one manually.`);
    }
    // Names that are almost always GP surgeries/care homes/hospices
    // mistakenly tagged amenity=hospital in OSM, not acute hospitals.
    const nonHospitalNamePattern = /medical centre|surgery|practi[cs]e|care home|hospice|clinic/i;
    const withDistance = (data.elements || [])
      .filter((el) => el.tags && el.tags.name)
      .filter((el) => el.tags.emergency !== 'no')
      .filter((el) => !nonHospitalNamePattern.test(el.tags.name))
      .map((el) => {
        const elLat = el.lat ?? el.center?.lat;
        const elLon = el.lon ?? el.center?.lon;
        return { tags: el.tags, distanceMiles: haversineMiles(lat, lon, elLat, elLon) };
      })
      .sort((a, b) => a.distanceMiles - b.distanceMiles);
    if (!withDistance.length) {
      throw new Error('No hospitals found within 60km — try adding one manually.');
    }
    // Return the 3 nearest candidates rather than trusting a single automated
    // answer — OSM data/tagging isn't always accurate or complete, so this
    // needs a human to sanity-check against local knowledge before it goes
    // on a document people would rely on in an emergency.
    return withDistance.slice(0, 3).map((candidate) => {
      const addressParts = [candidate.tags['addr:housenumber'], candidate.tags['addr:street'], candidate.tags['addr:city'], candidate.tags['addr:postcode']].filter(Boolean);
      const address = addressParts.length ? `, ${addressParts.join(', ')}` : '';
      const confidence = /^(yes|designated)$/.test(candidate.tags.emergency) ? 'confirmed A&E' : 'hospital — verify it has an A&E';
      return { text: `${candidate.tags.name} (${confidence})${address} (${candidate.distanceMiles.toFixed(1)} miles)` };
    });
  }

  function renderHospitalCandidates(listEl, candidates, namePrefix) {
    listEl.innerHTML = candidates.map((c, i) => `
      <label class="hospital-candidate">
        <input type="radio" name="${namePrefix}" value="${i}" ${i === 0 ? 'checked' : ''}>
        ${csEscapeHtml(c.text)}
      </label>`).join('');
    listEl.classList.remove('hidden');
  }

  async function onFindHospitalClick(booking, targetEl, btnEl, errorEl, listEl, useBtnEl, namePrefix) {
    errorEl.classList.add('hidden');
    listEl.classList.add('hidden');
    listEl.innerHTML = '';
    useBtnEl.classList.add('hidden');
    if (!booking || !booking.location) {
      errorEl.textContent = 'Add a location to the booking first.';
      errorEl.classList.remove('hidden');
      return;
    }
    btnEl.disabled = true;
    try {
      const candidates = await findNearestHospital(booking.location);
      listEl.dataset.candidates = JSON.stringify(candidates);
      renderHospitalCandidates(listEl, candidates, namePrefix);
      useBtnEl.classList.remove('hidden');
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.classList.remove('hidden');
    } finally {
      btnEl.disabled = false;
    }
  }

  function onUseHospitalClick(targetEl, listEl) {
    const checked = listEl.querySelector('input[type="radio"]:checked');
    if (!checked) return;
    const candidates = JSON.parse(listEl.dataset.candidates || '[]');
    const chosen = candidates[Number(checked.value)];
    if (!chosen) return;
    targetEl.value = chosen.text;
    listEl.classList.add('hidden');
    listEl.innerHTML = '';
  }

  function lonLatToWorldPx(lat, lon, zoom) {
    const tileSize = 256;
    const scale = 2 ** zoom * tileSize;
    const x = ((lon + 180) / 360) * scale;
    const latRad = (lat * Math.PI) / 180;
    const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * scale;
    return { x, y };
  }

  function loadTileImage(zoom, tx, ty) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = `https://tile.openstreetmap.org/${zoom}/${tx}/${ty}.png`;
    });
  }

  async function buildStaticMapDataUrl(lat, lon, widthPx = 480, heightPx = 280, zoom = 15) {
    const tileSize = 256;
    const center = lonLatToWorldPx(lat, lon, zoom);
    const topLeftX = center.x - widthPx / 2;
    const topLeftY = center.y - heightPx / 2;
    const startTx = Math.floor(topLeftX / tileSize);
    const startTy = Math.floor(topLeftY / tileSize);
    const endTx = Math.floor((topLeftX + widthPx) / tileSize);
    const endTy = Math.floor((topLeftY + heightPx) / tileSize);

    const canvas = document.createElement('canvas');
    canvas.width = widthPx;
    canvas.height = heightPx;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(0, 0, widthPx, heightPx);

    for (let tx = startTx; tx <= endTx; tx++) {
      for (let ty = startTy; ty <= endTy; ty++) {
        const img = await loadTileImage(zoom, tx, ty);
        if (img) ctx.drawImage(img, tx * tileSize - topLeftX, ty * tileSize - topLeftY);
      }
    }

    const cx = widthPx / 2;
    const cy = heightPx / 2;
    ctx.fillStyle = '#d64550';
    ctx.beginPath();
    ctx.arc(cx, cy - 9, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 4);
    ctx.lineTo(cx + 6, cy - 4);
    ctx.lineTo(cx, cy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a2530';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy - 9, 8, 0, Math.PI * 2);
    ctx.stroke();

    return canvas.toDataURL('image/png');
  }

  async function onLoadMapClick() {
    const booking = state.callSheetBooking;
    el.csMapError.classList.add('hidden');
    const lookupLocation = el.csWeatherLocationOverride.value.trim() || (booking && booking.location);
    if (!lookupLocation) {
      el.csMapError.textContent = 'Add a location to the booking first, or type a weather override above.';
      el.csMapError.classList.remove('hidden');
      return;
    }
    el.csLoadMapBtn.disabled = true;
    try {
      const { latitude, longitude } = await geocodeLocation(lookupLocation, 'map lookup');
      const dataUrl = await buildStaticMapDataUrl(parseFloat(latitude), parseFloat(longitude));
      el.csLocationMap.value = dataUrl;
      el.csLocationMapPreview.src = dataUrl;
      el.csLocationMapPreview.classList.remove('hidden');
    } catch (err) {
      el.csMapError.textContent = err.message;
      el.csMapError.classList.remove('hidden');
    } finally {
      el.csLoadMapBtn.disabled = false;
    }
  }

  async function fetchLiveWeather() {
    const booking = state.callSheetBooking;
    el.csWeatherError.classList.add('hidden');
    const lookupLocation = el.csWeatherLocationOverride.value.trim() || (booking && booking.location);
    if (!lookupLocation) {
      el.csWeatherError.textContent = 'Add a location to the booking first, or type an override above.';
      el.csWeatherError.classList.remove('hidden');
      return;
    }
    el.csFetchWeatherBtn.disabled = true;
    try {
      const { latitude, longitude, displayName: resolvedLocation } = await geocodeLocation(lookupLocation, 'weather lookup');
      const dateIso = booking.start_datetime.slice(0, 10);
      const forecastRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,precipitation_probability,windspeed_10m,weathercode&daily=sunrise,sunset&timezone=Europe%2FLondon&start_date=${dateIso}&end_date=${dateIso}`);
      const forecastData = await forecastRes.json();
      if (!forecastData.hourly) {
        if (forecastData.error && /out of allowed range/i.test(forecastData.reason || '')) {
          throw new Error("That date is too far away for a forecast yet — weather lookups only work roughly 2 weeks ahead. Try again closer to the shoot.");
        }
        throw new Error(forecastData.reason || 'Weather forecast unavailable for that date.');
      }

      const startHour = Number(booking.start_datetime.slice(11, 13));
      const endHour = Number(booking.end_datetime.slice(11, 13));
      const times = forecastData.hourly.time;
      const temps = forecastData.hourly.temperature_2m;
      const precip = forecastData.hourly.precipitation_probability;
      const wind = forecastData.hourly.windspeed_10m;
      const codes = forecastData.hourly.weathercode;

      const span = Math.max(endHour - startHour, 1);
      const step = Math.max(Math.round(span / 4), 1);
      const sampleHours = [];
      for (let h = startHour; h <= endHour; h += step) sampleHours.push(h);
      if (!sampleHours.includes(endHour)) sampleHours.push(endHour);

      const icons = [];
      const lines = sampleHours.map((h) => {
        const idx = times.findIndex((t) => Number(t.slice(11, 13)) === h);
        if (idx === -1) return null;
        const time12 = h === 0 ? '12am' : h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h - 12}pm`;
        icons.push(codes[idx]);
        return `${time12}: ${Math.round(temps[idx])}°C, ${precip[idx]}% chance of rain, ${Math.round(wind[idx])}mph wind`;
      }).filter(Boolean);

      if (!lines.length) throw new Error('No forecast data available for that time range.');
      el.csWeatherSummary.value = lines.join('\n');
      el.csWeatherIcons.value = JSON.stringify(icons);
      el.csWeatherLocation.value = resolvedLocation;
      updateWeatherLocationNote();
      renderWeatherIconPreview(icons, lines.join('\n'));

      if (forecastData.daily && forecastData.daily.sunrise && forecastData.daily.sunset) {
        const fmtTime = (iso) => iso.slice(11, 16);
        el.csSunriseSunset.value = `Sunrise ${fmtTime(forecastData.daily.sunrise[0])} · Sunset ${fmtTime(forecastData.daily.sunset[0])}`;
      }
    } catch (err) {
      el.csWeatherError.textContent = err.message;
      el.csWeatherError.classList.remove('hidden');
    } finally {
      el.csFetchWeatherBtn.disabled = false;
    }
  }

  const WEATHER_ICONS = {
    0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
    45: '🌫️', 48: '🌫️',
    51: '🌦️', 53: '🌦️', 55: '🌦️', 56: '🌧️', 57: '🌧️',
    61: '🌧️', 63: '🌧️', 65: '🌧️', 66: '🌧️', 67: '🌧️',
    71: '🌨️', 73: '🌨️', 75: '🌨️', 77: '🌨️',
    80: '🌦️', 81: '🌦️', 82: '🌧️',
    85: '🌨️', 86: '🌨️',
    95: '⛈️', 96: '⛈️', 99: '⛈️',
  };

  function weatherIconForCode(code) {
    return WEATHER_ICONS[code] || '🌡️';
  }

  function parseWeatherLine(line) {
    const m = /^(\S+):\s*(-?\d+)°C,\s*(\d+)% chance of rain,\s*(-?\d+)mph wind$/.exec((line || '').trim());
    if (!m) return null;
    return { time: m[1], temp: m[2], rain: m[3], wind: m[4] };
  }

  function updateWeatherLocationNote() {
    const location = el.csWeatherLocation.value;
    if (location) {
      el.csWeatherLocationNote.textContent = `Forecast for: ${location}`;
      el.csWeatherLocationNote.classList.remove('hidden');
    } else {
      el.csWeatherLocationNote.textContent = '';
      el.csWeatherLocationNote.classList.add('hidden');
    }
  }

  function renderWeatherIconPreview(icons, weatherText) {
    if (!icons || !icons.length) {
      el.csWeatherIconPreview.classList.add('hidden');
      el.csWeatherIconPreview.innerHTML = '';
      return;
    }
    const lines = (weatherText || '').split('\n').filter(Boolean);
    el.csWeatherIconPreview.innerHTML = icons.map((code, i) => {
      const parsed = parseWeatherLine(lines[i]);
      const time = parsed ? parsed.time : (lines[i] || '').split(':')[0] || '';
      const temp = parsed ? `${parsed.temp}°C` : '';
      return `<span class="cs-weather-chip">
        <span class="cs-weather-chip-time">${csEscapeHtml(time)}</span>
        <span class="cs-weather-chip-icon">${weatherIconForCode(code)}</span>
        ${temp ? `<span class="cs-weather-chip-temp">${csEscapeHtml(temp)}</span>` : ''}
      </span>`;
    }).join('');
    el.csWeatherIconPreview.classList.remove('hidden');
  }

  function csEscapeHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderWeatherPrintBody() {
    const lines = el.csWeatherSummary.value.split('\n').filter(Boolean);
    const icons = el.csWeatherIcons.value ? JSON.parse(el.csWeatherIcons.value) : null;
    const sunTimes = el.csSunriseSunset.value
      ? `<p class="cs-print-weather-suntimes">${csEscapeHtml(el.csSunriseSunset.value)}</p>`
      : '';
    const locationCaption = el.csWeatherLocation.value
      ? `<p class="cs-print-weather-location">Forecast for: ${csEscapeHtml(el.csWeatherLocation.value)}</p>`
      : '';
    if (icons && icons.length === lines.length) {
      return `<div class="cs-print-weather-row">${lines.map((line, i) => {
        const parsed = parseWeatherLine(line);
        if (parsed) {
          return `
        <div class="cs-print-weather-cell">
          <div class="cs-print-weather-time">${csEscapeHtml(parsed.time)}</div>
          <div class="cs-print-weather-icon">${weatherIconForCode(icons[i])}</div>
          <div class="cs-print-weather-temp">${csEscapeHtml(parsed.temp)}&deg;C</div>
          <div class="cs-print-weather-detail">${csEscapeHtml(parsed.rain)}% rain &middot; ${csEscapeHtml(parsed.wind)}mph</div>
        </div>`;
        }
        return `
        <div class="cs-print-weather-cell">
          <div class="cs-print-weather-icon">${weatherIconForCode(icons[i])}</div>
          <div class="cs-print-weather-text">${csEscapeHtml(line)}</div>
        </div>`;
      }).join('')}</div>${sunTimes}${locationCaption}`;
    }
    return `<p>${csEscapeHtml(el.csWeatherSummary.value).replace(/\n/g, '<br>')}</p>${sunTimes}${locationCaption}`;
  }

  function renderCallSheetPrintHtml() {
    const booking = state.callSheetBooking;
    const start = new Date(booking.start_datetime.replace(' ', 'T'));
    const dateLabel = start.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });

    const production = collectCallSheetRows(el.csProductionRows, CS_CREW_KEYS);
    const clients = collectCallSheetRows(el.csClientRows, ['name', 'title', 'contact', 'email', 'call_time']);
    const equipment = collectCallSheetRows(el.csEquipmentRows, ['supplier', 'items']);
    const schedule = collectCallSheetRows(el.csScheduleRows, ['time', 'description']);
    const generalNotes = document.getElementById('csGeneralNotes').value.trim();

    // A Car reg column only when someone on the list has one.
    const personTable = (rows) => {
      if (!rows.length) return '<p style="font-size:0.8rem;color:#777;">None added.</p>';
      const regs = rows.some((r) => (r.reg || '').trim());
      return `
      <table class="cs-print-table">
        <thead><tr><th>Name</th><th>Title</th><th>Contact</th><th>Email</th><th>Call time</th>${regs ? '<th>Car reg</th>' : ''}</tr></thead>
        <tbody>${rows.map((r) => `<tr><td>${csEscapeHtml(r.name)}</td><td>${csEscapeHtml(r.title)}</td><td>${csEscapeHtml(r.contact)}</td><td>${csEscapeHtml(r.email)}</td><td>${csEscapeHtml(r.call_time)}</td>${regs ? `<td>${csEscapeHtml(r.reg || '')}</td>` : ''}</tr>`).join('')}</tbody>
      </table>`;
    };

    const equipmentRows = equipment.map((r) => `<tr><td>${csEscapeHtml(r.supplier)}</td><td>${csEscapeHtml(r.items).replace(/\n/g, '<br>')}</td></tr>`).join('');
    const scheduleRows = schedule.map((r) => `<tr><td>${csEscapeHtml(r.time)}</td><td>${csEscapeHtml(r.description)}</td></tr>`).join('');
    const dayInfo = csEscapeHtml(el.csDayInfo.value);
    const w3wSlug = (booking.what3words || '').replace(/^\/\/\//, '');

    return `
      <div class="cs-print-header">
        <img class="cs-print-logo" src="fuzzy-duck-logo.png" alt="Fuzzy Duck">
        <h1>${csEscapeHtml(booking.title)}</h1>
        <p class="cs-day">${dayInfo ? dayInfo + ' — ' : ''}${dateLabel}</p>
        ${lastSavedPrintHtml('callSheet')}
      </div>
      <div class="cs-print-confidential">
        <strong>STRICTLY CONFIDENTIAL</strong>
        Under the Data Protection Act 1998, production are responsible for ensuring all information contained within this
        document is used in compliance with the Act. Store this information securely, don't disclose it to anyone without a
        clear business reason to see it, and destroy it securely once the shoot is complete.
      </div>

      ${generalNotes ? `
      <div class="cs-print-box">
        <div class="cs-print-box-title">GENERAL NOTES</div>
        <div class="cs-print-box-body"><p>${csEscapeHtml(generalNotes).replace(/\n/g, '<br>')}</p></div>
      </div>` : ''}

      <div class="cs-print-box">
        <div class="cs-print-box-title">LOCATION</div>
        <div class="cs-print-box-body">
          ${booking.location ? `<p><strong>Address:</strong> ${csEscapeHtml(booking.location)}</p>` : ''}
          ${booking.what3words ? `<p><strong>what3words:</strong> ${csEscapeHtml(booking.what3words)} &mdash; <a href="https://what3words.com/${csEscapeHtml(w3wSlug)}">open</a></p>` : ''}
          ${el.csLocationContactName.value ? `<p><strong>Contact on arrival:</strong> ${csEscapeHtml(el.csLocationContactName.value)}${el.csLocationContactPhone.value ? ' — ' + csEscapeHtml(el.csLocationContactPhone.value) : ''}</p>` : ''}
          ${el.csParkingNotes.value ? `<p><strong>Parking:</strong> ${csEscapeHtml(el.csParkingNotes.value).replace(/\n/g, '<br>')}</p>` : ''}
          ${el.csLocationMap.value ? `<img class="cs-print-map" src="${el.csLocationMap.value}" alt="Map of the shoot location">` : ''}
        </div>
      </div>

      ${el.csWeatherSummary.value ? `
      <div class="cs-print-box">
        <div class="cs-print-box-title">WEATHER</div>
        <div class="cs-print-box-body">${renderWeatherPrintBody()}</div>
      </div>` : ''}

      <div class="cs-print-box cs-print-box-breakable">
        <div class="cs-print-box-title">PRODUCTION</div>
        <div class="cs-print-box-body">${personTable(production)}</div>
      </div>

      ${clients.length ? `
      <div class="cs-print-box cs-print-box-breakable">
        <div class="cs-print-box-title">CLIENT</div>
        <div class="cs-print-box-body">${personTable(clients)}</div>
      </div>` : ''}

      ${equipment.length ? `
      <div class="cs-print-box cs-print-box-breakable">
        <div class="cs-print-box-title">SUPPLIER &amp; EQUIPMENT</div>
        <div class="cs-print-box-body">
          <table class="cs-print-table"><thead><tr><th style="width:30%">Supplier</th><th>Equipment</th></tr></thead>
          <tbody>${equipmentRows}</tbody></table>
        </div>
      </div>` : ''}

      ${schedule.length ? `
      <div class="cs-print-box cs-print-box-breakable">
        <div class="cs-print-box-title">SCHEDULE</div>
        <div class="cs-print-box-body">
          <table class="cs-print-table"><thead><tr><th style="width:25%">Time</th><th>Activity</th></tr></thead>
          <tbody>${scheduleRows}</tbody></table>
        </div>
      </div>` : ''}

      <div class="cs-print-box">
        <div class="cs-print-box-title">EMERGENCY</div>
        <div class="cs-print-box-body">
          <p><strong>Fire / Police / Ambulance:</strong> 111 non-emergency, 999 emergency</p>
          ${el.csNearestAe.value ? `<p><strong>Nearest A&amp;E:</strong> ${csEscapeHtml(el.csNearestAe.value).replace(/\n/g, '<br>')}</p>` : ''}
        </div>
      </div>

      ${docImagesPrintHtml('cs')}

      <p class="cs-print-footer">
        30 day payment terms for processing invoices. Please forward invoices to accounts@fuzzyduck.co.uk and cc the production manager.
      </p>
    `;
  }

  // The name "Save as PDF" suggests: the booking's title (its job code and
  // name), the document and the date, e.g. UU1350_BNWU2027_MoorPool_DroneRiskAss_09Dec26.
  function docFileName(booking, docLabel) {
    if (!booking) return document.title;
    const d = new Date(String(booking.start_datetime || '').replace(' ', 'T'));
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const date = isNaN(d) ? '' : `${String(d.getDate()).padStart(2, '0')}${months[d.getMonth()]}${String(d.getFullYear()).slice(2)}`;
    let title = String(booking.title || '').trim();
    // No job code at the start of the title: lead with the Synergist job number.
    const jobNo = String(booking.synergist_job_number || '').replace(/^\d+\/0*/, '');
    if (jobNo && !/^[A-Z]{2,5}\d{2,4}\b/i.test(title)) title = `${jobNo} ${title}`;
    return [title, docLabel, date].filter(Boolean).join('_')
      .replace(/[\\/:*?"<>|#%&{}$!'@+`=]/g, '')
      .replace(/\s*[—–]\s*|\s+-\s+/g, '_')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');
  }

  // others: more [printArea, html] pairs printed in the same go, each
  // starting a new page (Download all paperwork). fileName: the name the
  // print dialog suggests when saving as a PDF (it uses the page title).
  function triggerDocumentPrint(printAreaEl, html, others = [], fileName = '') {
    el.callSheetPrintArea.innerHTML = '';
    el.shotListPrintArea.innerHTML = '';
    el.riskAssessmentPrintArea.innerHTML = '';
    printAreaEl.innerHTML = html;
    for (const [area, more] of others) area.innerHTML = more;

    const styleTag = document.createElement('style');
    styleTag.textContent = '@page { size: portrait; margin: 12mm; }';
    document.head.appendChild(styleTag);
    document.body.classList.add('printing-document');
    document.body.classList.toggle('printing-all', others.length > 0);
    const pageTitle = document.title;
    if (fileName) document.title = fileName;

    const cleanup = () => {
      document.body.classList.remove('printing-document', 'printing-all');
      styleTag.remove();
      document.title = pageTitle;
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 8000);
  }

  function onPrintCallSheetClick() {
    if (!state.callSheetBooking) return;
    triggerDocumentPrint(el.callSheetPrintArea, renderCallSheetPrintHtml(), [], docFileName(state.callSheetBooking, 'CallSheet'));
  }

  function buildShotListSection(data) {
    const section = document.createElement('div');
    section.className = 'shotlist-section';

    const row = document.createElement('div');
    row.className = 'field-row';

    const headingInput = document.createElement('input');
    headingInput.type = 'text';
    headingInput.className = 'sl-heading';
    headingInput.placeholder = 'Section heading (e.g. ESTABLISHING)';
    headingInput.value = (data && data.heading) || '';

    const noteInput = document.createElement('input');
    noteInput.type = 'text';
    noteInput.className = 'sl-note';
    noteInput.placeholder = 'Note (optional, e.g. 50FPS for cutaways)';
    noteInput.value = (data && data.note) || '';

    row.appendChild(headingInput);
    row.appendChild(noteInput);

    const itemsInput = document.createElement('textarea');
    itemsInput.className = 'sl-items';
    itemsInput.rows = 4;
    itemsInput.placeholder = 'One shot per line';
    itemsInput.value = (data && data.items) ? data.items.join('\n') : '';

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'cs-remove-row';
    removeBtn.textContent = 'Remove section';
    removeBtn.addEventListener('click', () => section.remove());

    section.appendChild(row);
    section.appendChild(itemsInput);
    section.appendChild(removeBtn);
    el.slSections.appendChild(section);
  }

  function collectShotListSections() {
    return Array.from(el.slSections.querySelectorAll('.shotlist-section')).map((section) => ({
      heading: section.querySelector('.sl-heading').value.trim(),
      note: section.querySelector('.sl-note').value.trim(),
      items: section.querySelector('.sl-items').value.split('\n').map((s) => s.trim()).filter(Boolean),
    })).filter((s) => s.heading || s.items.length);
  }

  async function openShotList(booking) {
    state.shotListBooking = booking;
    el.shotListTitle.textContent = booking.title;
    el.shotListError.classList.add('hidden');
    el.shotListSavedNote.classList.add('hidden');
    el.shotListBackdrop.classList.remove('hidden');
    try {
      const data = await apiGet(`api/shot_list_get.php?booking_id=${booking.id}`);
      el.slSubtitle.value = data.subtitle || '';
      el.slSections.innerHTML = '';
      if (data.sections.length) {
        for (const section of data.sections) buildShotListSection(section);
      } else {
        buildShotListSection({});
      }
    } catch (err) {
      el.shotListError.textContent = err.message;
      el.shotListError.classList.remove('hidden');
    }
  }

  function closeShotList() {
    el.shotListBackdrop.classList.add('hidden');
    state.shotListBooking = null;
  }

  async function saveShotList() {
    if (!state.shotListBooking) return;
    el.shotListError.classList.add('hidden');
    el.shotListSavedNote.classList.add('hidden');
    el.saveShotListBtn.disabled = true;
    try {
      await apiPost(`api/shot_list_save.php?booking_id=${state.shotListBooking.id}`, {
        subtitle: el.slSubtitle.value.trim(),
        sections: collectShotListSections(),
      });
      el.shotListSavedNote.classList.remove('hidden');
    } catch (err) {
      el.shotListError.textContent = err.message;
      el.shotListError.classList.remove('hidden');
    } finally {
      el.saveShotListBtn.disabled = false;
    }
  }

  function renderShotListPrintHtml() {
    const booking = state.shotListBooking;
    const start = new Date(booking.start_datetime.replace(' ', 'T'));
    const dateLabel = start.toLocaleDateString([], { day: '2-digit', month: '2-digit', year: 'numeric' });
    const sections = collectShotListSections();

    const sectionsHtml = sections.map((s) => `
      <div class="sl-print-section">
        <h2>${csEscapeHtml(s.heading)}</h2>
        <ul>${s.items.map((item) => `<li>${csEscapeHtml(item)}</li>`).join('')}</ul>
        ${s.note ? `<p class="sl-print-note">${csEscapeHtml(s.note)}</p>` : ''}
      </div>`).join('');

    return `
      <div class="doc-print-masthead">
        <div class="doc-print-masthead-text">
          <h1>SHOT LIST</h1>
          <p class="cs-day">${booking.client_name ? csEscapeHtml(booking.client_name) + ' — ' : ''}${csEscapeHtml(el.slSubtitle.value || booking.title)} — ${dateLabel}</p>
        </div>
        <img class="doc-print-masthead-logo" src="fuzzy-duck-logo.png" alt="Fuzzy Duck">
      </div>
      ${sectionsHtml}
    `;
  }

  function onPrintShotListClick() {
    if (!state.shotListBooking) return;
    triggerDocumentPrint(el.shotListPrintArea, renderShotListPrintHtml(), [], docFileName(state.shotListBooking, 'ShotList'));
  }

  const RA_STANDARD_QUESTIONS = [
    { key: 'fire_detection', category: 'Fire', question: 'Do you have adequate means of fire detection and a means of raising the alarm in place?' },
    { key: 'fire_exits', category: 'Fire', question: 'Are there adequate numbers of fire exits which are unlocked, signed, and kept clear at all times?' },
    { key: 'fire_extinguishers', category: 'Fire', question: 'Are there adequate numbers of fire extinguishers in place?' },
    { key: 'fire_briefing', category: 'Fire', question: 'Will everyone be briefed on the emergency arrangements in place?' },
    { key: 'first_aiders', category: 'First Aid', question: 'First aiders/First Aid Kits/Paramedics in place as required?' },
    { key: 'heating_ventilation', category: 'Welfare', question: 'Adequate heating and ventilation?' },
    { key: 'drinking_water', category: 'Welfare', question: 'Drinking water available?' },
    { key: 'washing_changing', category: 'Welfare', question: 'Washing and changing facilities provided if necessary?' },
  ];

  const RA_HAZARD_FIELDS = [
    { key: 'hazard', placeholder: 'Hazard', flex: '0 0 160px' },
    { key: 'to_whom', placeholder: 'To whom', flex: '0 0 130px' },
    { key: 'precautions', placeholder: 'Precautions (one per line)', type: 'textarea', flex: '1' },
    { key: 'level', placeholder: 'Level', flex: '0 0 60px' },
  ];

  // An install risk assessment: same columns underneath, its own wording.
  const RA_INSTALL_HAZARD_FIELDS = [
    { key: 'hazard', placeholder: 'Hazard', flex: '0 0 160px' },
    { key: 'to_whom', placeholder: 'Who may be affected', flex: '0 0 130px' },
    { key: 'precautions', placeholder: 'Controls required (one per line)', type: 'textarea', flex: '1' },
    { key: 'level', placeholder: 'Residual risk', flex: '0 0 90px' },
  ];
  const RA_INSTALL_STATUSES = ['Confirm on arrival', 'In place', 'Available', 'Recorded', 'N/A'];

  function raIsInstall() {
    return !!state.riskAssessmentBooking && state.riskAssessmentBooking.booking_type === 'install';
  }
  function raHazardFields() {
    return raIsInstall() ? RA_INSTALL_HAZARD_FIELDS : RA_HAZARD_FIELDS;
  }
  function applyRaKind() {
    const install = raIsInstall();
    el.raHeading.textContent = install ? 'Installation risk assessment' : 'Risk assessment';
    el.raShootDateLabel.textContent = install ? 'Date of install' : 'Date of shoot';
    el.raLeadLabel.textContent = install ? 'Installation lead' : 'Director';
    el.raCrewHeading.textContent = install ? 'Installation team' : 'Crew / experts engaged';
    el.raHazardsHeading.innerHTML = install ? 'Hazards identified &amp; controls required' : 'Hazards identified &amp; precautions';
    el.raSignoffLeadLabel.textContent = install ? 'Installation lead' : 'Director name';
    el.raSignoffSecondLabel.textContent = install ? 'Venue representative' : 'Producer name';
    el.raBriefDescription.placeholder = install ? 'What\'s being installed, and what the work involves...' : 'What\'s being filmed, and any key handling/access instructions...';
    el.raCrewExperts.placeholder = install ? 'One per line, e.g. Matt Geeling - Operations Director' : 'One per line, e.g. Mark Kuczewski - Production Director / Camera Operator';
    document.querySelectorAll('.ra-install-only').forEach((n) => n.classList.toggle('hidden', !install));
    document.querySelectorAll('.ra-film-only').forEach((n) => n.classList.toggle('hidden', install));
    // The drone RA is an extra, separate document; the normal RA stays whole.
    const drone = raIsDrone();
    document.querySelectorAll('.ra-drone-only').forEach((n) => n.classList.toggle('hidden', !drone));
  }

  // ---- Drone risk assessment --------------------------------------------
  const RA_DRONE_FIELDS = [
    { key: 'hazard', placeholder: 'Hazard', flex: '0 0 160px' },
    { key: 'remedy', placeholder: 'Remedy (one per line)', type: 'textarea', flex: '1' },
    { key: 'risk', placeholder: 'Risk 1–25', flex: '0 0 70px' },
  ];
  const RA_DRONE_TEXT_IDS = {
    pilot: 'raDronePilot', operator_id: 'raDroneOperatorId', operator_expiry: 'raDroneOperatorExpiry',
    flyer_id: 'raDroneFlyerId', flyer_expiry: 'raDroneFlyerExpiry', kit: 'raDroneKit',
    notes: 'raDroneNotes', method: 'raDroneMethod', map_note: 'raDroneMapNote',
  };
  const RA_DRONE_PILOT_KEYS = ['operator_id', 'operator_expiry', 'flyer_id', 'flyer_expiry', 'kit'];

  function raIsDrone() {
    return !raIsInstall() && document.getElementById('raIsDrone').checked;
  }

  // The remembered pilot details for this name (or the only one saved).
  function raDronePilotFor(name) {
    const pilots = state.dronePilots || {};
    const keys = Object.keys(pilots);
    const n = (name || '').trim().toLowerCase();
    if (n) {
      const hit = keys.find((k) => k.toLowerCase() === n)
        || keys.find((k) => n.startsWith(k.toLowerCase().split(' - ')[0]) || k.toLowerCase().startsWith(n.split(' - ')[0]));
      if (hit) return { pilot: hit, ...pilots[hit] };
    }
    return keys.length === 1 ? { pilot: keys[0], ...pilots[keys[0]] } : null;
  }

  function fillDrone(d) {
    d = d || {};
    for (const [k, id] of Object.entries(RA_DRONE_TEXT_IDS)) document.getElementById(id).value = d[k] || '';
    const rows = document.getElementById('raDroneChecklistRows');
    rows.innerHTML = '';
    for (const r of d.checklist || []) buildCallSheetFieldRow(rows, RA_DRONE_FIELDS, r);
  }

  // Ticking "drone" on an empty drone section fills in the starting checklist,
  // method statement and the pilot's remembered IDs.
  function fillDroneDefaultsIfEmpty() {
    const rows = document.getElementById('raDroneChecklistRows');
    const defaults = state.raDroneDefaults || {};
    if (!rows.querySelector('.callsheet-row')) {
      for (const r of defaults.checklist || []) buildCallSheetFieldRow(rows, RA_DRONE_FIELDS, r);
    }
    const method = document.getElementById('raDroneMethod');
    if (!method.value.trim()) method.value = defaults.method || '';
    const pilotEl = document.getElementById('raDronePilot');
    const known = raDronePilotFor(pilotEl.value || el.raDirectorName.value);
    if (known) {
      if (!pilotEl.value.trim()) pilotEl.value = known.pilot;
      for (const k of RA_DRONE_PILOT_KEYS) {
        const input = document.getElementById(RA_DRONE_TEXT_IDS[k]);
        if (!input.value.trim()) input.value = known[k] || '';
      }
    }
  }

  function collectDrone() {
    const d = { on: raIsDrone() };
    for (const [k, id] of Object.entries(RA_DRONE_TEXT_IDS)) d[k] = document.getElementById(id).value.trim();
    d.checklist = collectCallSheetRows(document.getElementById('raDroneChecklistRows'), ['hazard', 'remedy', 'risk']);
    d.images = docImagesForSave('drone');
    return d;
  }

  function raDroneRememberNote(text) {
    const note = document.getElementById('raDroneRememberNote');
    note.textContent = text;
    note.classList.toggle('hidden', !text);
  }

  async function rememberDronePilot() {
    const d = collectDrone();
    if (!d.pilot) {
      raDroneRememberNote('Fill in the drone operator / pilot first.');
      return;
    }
    const btn = document.getElementById('raDroneRememberBtn');
    btn.disabled = true;
    try {
      const pilot = { pilot: d.pilot };
      for (const k of RA_DRONE_PILOT_KEYS) pilot[k] = d[k];
      const data = await apiPost('api/doc_settings.php', { drone_pilot: pilot });
      state.dronePilots = data.drone_pilots || {};
      raDroneRememberNote(`Saved — these fill in automatically on drone risk assessments for ${d.pilot}.`);
    } catch (err) {
      raDroneRememberNote(err.message);
    } finally {
      btn.disabled = false;
    }
  }

  function renderInstallArrangementsRows(data) {
    el.raStandardRows.innerHTML = '';
    for (const r of (data && data.rows) || []) {
      const row = document.createElement('div');
      row.className = 'ra-standard-row';
      row.dataset.category = r.category;
      row.style.gridTemplateColumns = '80px 170px 1fr';
      const categoryEl = document.createElement('p');
      categoryEl.className = 'ra-standard-question';
      categoryEl.textContent = r.category;
      const select = document.createElement('select');
      select.className = 'ra-standard-answer';
      for (const opt of new Set([...RA_INSTALL_STATUSES, r.status].filter(Boolean))) {
        const optEl = document.createElement('option');
        optEl.value = opt;
        optEl.textContent = opt;
        optEl.selected = opt === r.status;
        select.appendChild(optEl);
      }
      const control = document.createElement('textarea');
      control.className = 'ra-standard-detail';
      control.rows = 3;
      control.placeholder = 'Control / arrangement';
      control.value = r.control || '';
      row.appendChild(categoryEl);
      row.appendChild(select);
      row.appendChild(control);
      el.raStandardRows.appendChild(row);
    }
  }

  function renderStandardArrangementsRows(data) {
    if (raIsInstall()) {
      renderInstallArrangementsRows(data);
      return;
    }
    el.raStandardRows.innerHTML = '';
    let lastCategory = null;
    for (const q of RA_STANDARD_QUESTIONS) {
      if (q.category !== lastCategory) {
        const heading = document.createElement('h4');
        heading.className = 'ra-category-heading';
        heading.textContent = q.category;
        el.raStandardRows.appendChild(heading);
        lastCategory = q.category;
      }
      const saved = (data && data[q.key]) || {};
      const row = document.createElement('div');
      row.className = 'ra-standard-row';
      row.dataset.key = q.key;
      const questionEl = document.createElement('p');
      questionEl.className = 'ra-standard-question';
      questionEl.textContent = q.question;
      const select = document.createElement('select');
      select.className = 'ra-standard-answer';
      for (const opt of ['Yes', 'No', 'N/A']) {
        const optEl = document.createElement('option');
        optEl.value = opt;
        optEl.textContent = opt;
        if ((saved.answer || 'Yes') === opt) optEl.selected = true;
        select.appendChild(optEl);
      }
      const detail = document.createElement('textarea');
      detail.className = 'ra-standard-detail';
      detail.rows = 2;
      detail.placeholder = 'Detail / notes';
      detail.value = saved.detail || '';
      row.appendChild(questionEl);
      row.appendChild(select);
      row.appendChild(detail);
      el.raStandardRows.appendChild(row);
    }
  }

  function collectStandardArrangements() {
    if (raIsInstall()) {
      return {
        kind: 'install',
        assessment_date: el.raAssessmentDate.value,
        rows: Array.from(el.raStandardRows.querySelectorAll('.ra-standard-row')).map((row) => ({
          category: row.dataset.category,
          control: row.querySelector('.ra-standard-detail').value.trim(),
          status: row.querySelector('.ra-standard-answer').value,
        })),
      };
    }
    const result = {};
    for (const row of el.raStandardRows.querySelectorAll('.ra-standard-row')) {
      result[row.dataset.key] = {
        answer: row.querySelector('.ra-standard-answer').value,
        detail: row.querySelector('.ra-standard-detail').value.trim(),
      };
    }
    return result;
  }

  async function openRiskAssessment(booking) {
    state.riskAssessmentBooking = booking;
    el.riskAssessmentTitle.textContent = booking.title;
    el.riskAssessmentError.classList.add('hidden');
    setLastSaved('riskAssessment', null);
    el.raHospitalError.classList.add('hidden');
    el.raHospitalCandidates.classList.add('hidden');
    el.raHospitalCandidates.innerHTML = '';
    el.raUseHospitalBtn.classList.add('hidden');
    el.riskAssessmentBackdrop.classList.remove('hidden');
    el.raTemplateNote.classList.add('hidden');
    try {
      const data = await apiGet(`api/risk_assessment_get.php?booking_id=${booking.id}`);
      state.riskAssessmentBooking = data.booking;
      state.raDroneDefaults = data.drone_defaults || {};
      state.dronePilots = data.drone_pilots || {};
      document.getElementById('raIsDrone').checked = !!(data.drone && data.drone.on);
      fillDrone(data.drone);
      raDroneRememberNote('');
      docImages.ra = Array.isArray(data.images) ? data.images.slice() : [];
      renderDocImages('ra');
      docImages.drone = data.drone && Array.isArray(data.drone.images) ? data.drone.images.slice() : [];
      renderDocImages('drone');
      applyRaKind();
      loadRaTemplateOptions();
      el.raAssessmentDate.value = (data.standard_arrangements && data.standard_arrangements.assessment_date) || new Date().toISOString().slice(0, 10);
      el.riskAssessmentTitle.textContent = data.booking.title;
      el.raShootDateRow.classList.toggle('hidden', !state.standaloneDocType);
      if (state.standaloneDocType) {
        el.raShootDate.value = data.booking.start_datetime.slice(0, 10);
        el.raLocation.value = data.booking.location || '';
        el.raWhat3Words.value = data.booking.what3words || '';
      }
      el.raClientName.value = data.client_name || '';
      el.raLocationContact.value = data.location_contact || '';
      el.raDirectorName.value = data.director_name || '';
      el.raDirectorEmail.value = data.director_email || '';
      el.raDirectorMobile.value = data.director_mobile || '';
      el.raPmName.value = data.production_manager_name || '';
      el.raPmEmail.value = data.production_manager_email || '';
      el.raPmMobile.value = data.production_manager_mobile || '';
      el.raBriefDescription.value = data.brief_description || '';
      el.raCrewExperts.value = data.crew_experts || '';
      el.raNearestAe.value = data.nearest_ae || '';
      setLastSaved('riskAssessment', data.updated_at ? data.updated_at * 1000 : null);
      el.raSignoffDirectorName.value = data.signoff_director_name || '';
      el.raSignoffDirectorDate.value = data.signoff_director_date || '';
      el.raSignoffProducerName.value = data.signoff_producer_name || '';
      el.raSignoffProducerDate.value = data.signoff_producer_date || '';

      renderStandardArrangementsRows(data.standard_arrangements);

      el.raHazardRows.innerHTML = '';
      for (const row of data.hazards) buildCallSheetFieldRow(el.raHazardRows, raHazardFields(), row);
    } catch (err) {
      el.riskAssessmentError.textContent = err.message;
      el.riskAssessmentError.classList.remove('hidden');
    }
  }

  async function loadRaTemplateOptions() {
    el.raTemplateSelect.innerHTML = '<option value="">— Select a template —</option>';
    try {
      const data = await apiGet('api/ra_templates_list.php');
      for (const t of data.templates.filter((x) => !!x.install === raIsInstall())) {
        const opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = t.name;
        el.raTemplateSelect.appendChild(opt);
      }
    } catch (err) {
      // Leave the select at just its placeholder option.
    }
  }

  async function onLoadRaTemplateClick() {
    const templateId = el.raTemplateSelect.value;
    if (!templateId) return;
    el.riskAssessmentError.classList.add('hidden');
    el.raTemplateNote.classList.add('hidden');
    el.raLoadTemplateBtn.disabled = true;
    try {
      const data = await apiGet(`api/ra_template_get.php?id=${templateId}`);
      renderStandardArrangementsRows(data.standard_arrangements);
      el.raHazardRows.innerHTML = '';
      for (const row of data.hazards) buildCallSheetFieldRow(el.raHazardRows, raHazardFields(), row);
      el.raTemplateNote.textContent = `Loaded "${data.name}" — review before saving.`;
      el.raTemplateNote.classList.remove('hidden');
    } catch (err) {
      el.riskAssessmentError.textContent = err.message;
      el.riskAssessmentError.classList.remove('hidden');
    } finally {
      el.raLoadTemplateBtn.disabled = false;
    }
  }

  async function onSaveRaTemplateClick() {
    const name = prompt('Name this template (e.g. "Drone shoot", "Studio shoot"):');
    if (!name || !name.trim()) return;
    el.riskAssessmentError.classList.add('hidden');
    el.raSaveTemplateBtn.disabled = true;
    try {
      await apiPost('api/ra_template_create.php', {
        name: name.trim(),
        standard_arrangements: collectStandardArrangements(),
        hazards: collectCallSheetRows(el.raHazardRows, ['hazard', 'to_whom', 'precautions', 'level']),
      });
      await loadRaTemplateOptions();
      el.raTemplateNote.textContent = `Saved as "${name.trim()}".`;
      el.raTemplateNote.classList.remove('hidden');
    } catch (err) {
      el.riskAssessmentError.textContent = err.message;
      el.riskAssessmentError.classList.remove('hidden');
    } finally {
      el.raSaveTemplateBtn.disabled = false;
    }
  }

  async function onDeleteRaTemplateClick() {
    const templateId = el.raTemplateSelect.value;
    if (!templateId) return;
    const label = el.raTemplateSelect.options[el.raTemplateSelect.selectedIndex].textContent;
    if (!confirm(`Delete the "${label}" template? This can't be undone.`)) return;
    try {
      await apiPost(`api/ra_template_delete.php?id=${templateId}`);
      await loadRaTemplateOptions();
    } catch (err) {
      el.riskAssessmentError.textContent = err.message;
      el.riskAssessmentError.classList.remove('hidden');
    }
  }

  function closeRiskAssessment() {
    if (state.standaloneDocType) {
      location.href = `documents.html?type=${state.standaloneDocType}`;
      return;
    }
    el.riskAssessmentBackdrop.classList.add('hidden');
    state.riskAssessmentBooking = null;
  }

  async function saveRiskAssessment() {
    if (!state.riskAssessmentBooking) return;
    el.riskAssessmentError.classList.add('hidden');
    el.saveRiskAssessmentBtn.disabled = true;
    try {
      await apiPost(`api/risk_assessment_save.php?booking_id=${state.riskAssessmentBooking.id}`, {
        client_name: el.raClientName.value.trim(),
        location_contact: el.raLocationContact.value.trim(),
        director_name: el.raDirectorName.value.trim(),
        director_email: el.raDirectorEmail.value.trim(),
        director_mobile: el.raDirectorMobile.value.trim(),
        production_manager_name: el.raPmName.value.trim(),
        production_manager_email: el.raPmEmail.value.trim(),
        production_manager_mobile: el.raPmMobile.value.trim(),
        brief_description: el.raBriefDescription.value.trim(),
        crew_experts: el.raCrewExperts.value.trim(),
        nearest_ae: el.raNearestAe.value.trim(),
        standard_arrangements: collectStandardArrangements(),
        hazards: collectCallSheetRows(el.raHazardRows, ['hazard', 'to_whom', 'precautions', 'level']),
        signoff_director_name: el.raSignoffDirectorName.value.trim(),
        signoff_director_date: el.raSignoffDirectorDate.value,
        signoff_producer_name: el.raSignoffProducerName.value.trim(),
        signoff_producer_date: el.raSignoffProducerDate.value,
        drone: raIsInstall() ? null : collectDrone(),
        images: docImagesForSave('ra'),
      });
      if (state.standaloneDocType) {
        await apiPost(`api/standalone_doc_update.php?id=${state.riskAssessmentBooking.id}`, {
          date: el.raShootDate.value,
          location: el.raLocation.value.trim(),
          what3words: el.raWhat3Words.value.trim(),
        });
      }
      setLastSaved('riskAssessment', Date.now());
    } catch (err) {
      el.riskAssessmentError.textContent = err.message;
      el.riskAssessmentError.classList.remove('hidden');
    } finally {
      el.saveRiskAssessmentBtn.disabled = false;
    }
  }

  function raSignatureHtml(name) {
    const trimmed = (name || '').trim();
    if (!trimmed) return '';
    return `<span class="ra-signature">${csEscapeHtml(trimmed)}</span>`;
  }

  function renderInstallRiskAssessmentPrintHtml() {
    const booking = state.riskAssessmentBooking;
    const start = new Date(booking.start_datetime.replace(' ', 'T'));
    const longDate = (d) => d.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
    const signedOn = (v) => (v ? longDate(new Date(v + 'T00:00:00')) : '');
    const assessed = el.raAssessmentDate.value;
    const multiline = (v) => csEscapeHtml(v).replace(/\n/g, '<br>');
    const standard = collectStandardArrangements().rows;
    const hazards = collectCallSheetRows(el.raHazardRows, ['hazard', 'to_whom', 'precautions', 'level']);
    const colours = { L: '#8fce7a', M: '#ffe066', H: '#f6a94a', E: '#e06666' };
    const matrix = [
      ['Almost certain', 'MHHEE'], ['Likely', 'MMHHE'], ['Possible', 'LMMHE'], ['Unlikely', 'LLMMH'], ['Rare', 'LLLMH'],
    ];
    return `
      <div class="doc-print-masthead">
        <div class="doc-print-masthead-text">
          <h1>INSTALLATION RISK ASSESSMENT</h1>
          <p class="cs-day">${csEscapeHtml(booking.title)} — ${longDate(start)}${(booking.end_datetime || '').slice(0, 10) > booking.start_datetime.slice(0, 10) ? ` to ${longDate(new Date(booking.end_datetime.replace(' ', 'T')))}` : ''}</p>
          ${lastSavedPrintHtml('riskAssessment')}
        </div>
        <img class="doc-print-masthead-logo" src="fuzzy-duck-logo.png" alt="Fuzzy Duck">
      </div>

      <table class="cs-print-table ra-print-header-table">
        <tbody>
          <tr><td class="ra-header-label">Client</td><td>${csEscapeHtml(el.raClientName.value)}</td></tr>
          <tr><td class="ra-header-label">Location</td><td>${csEscapeHtml(booking.location || '')}</td></tr>
          <tr><td class="ra-header-label">Location contact</td><td>${csEscapeHtml(el.raLocationContact.value)}</td></tr>
          <tr><td class="ra-header-label">Installation lead</td><td>${csEscapeHtml(el.raDirectorName.value)}</td></tr>
          <tr><td class="ra-header-label">Installation team</td><td>${multiline(el.raCrewExperts.value)}</td></tr>
          <tr><td class="ra-header-label">Assessment date</td><td>${signedOn(assessed)}</td></tr>
        </tbody>
      </table>

      <div class="cs-print-box">
        <div class="cs-print-box-title">BRIEF DESCRIPTION</div>
        <div class="cs-print-box-body"><p>${multiline(el.raBriefDescription.value)}</p></div>
      </div>

      <div class="cs-print-box cs-print-box-breakable">
        <div class="cs-print-box-title">FIRE, FIRST AID, EMERGENCY &amp; WELFARE ARRANGEMENTS</div>
        <div class="cs-print-box-body">
          <table class="cs-print-table ra-print-standard-table">
            <thead><tr><th style="width:14%">Category</th><th>Control / arrangement</th><th style="width:14%">Status</th></tr></thead>
            <tbody>${standard.map((r) => `
              <tr><td>${csEscapeHtml(r.category)}</td><td>${multiline(r.control)}</td><td>${csEscapeHtml(r.status)}</td></tr>`).join('')}
              <tr><td>Nearest A&amp;E</td><td>${multiline(el.raNearestAe.value)}</td><td>Recorded</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="cs-print-box cs-print-box-breakable" style="break-before:page;">
        <div class="cs-print-box-title">HAZARDS IDENTIFIED / RISKS ARISING</div>
        <div class="cs-print-box-body">${hazards.length ? `
          <table class="cs-print-table ra-print-hazards-table">
            <thead><tr><th style="width:18%">Hazard</th><th style="width:16%">Who may be affected</th><th>Controls required</th><th style="width:9%">Residual risk</th></tr></thead>
            <tbody>${hazards.map((h) => `
              <tr>
                <td>${csEscapeHtml(h.hazard)}</td>
                <td>${csEscapeHtml(h.to_whom)}</td>
                <td><ul class="ra-precautions-list">${h.precautions.split('\n').map((p) => p.trim()).filter(Boolean).map((p) => `<li>${csEscapeHtml(p)}</li>`).join('')}</ul></td>
                <td>${csEscapeHtml(h.level)}</td>
              </tr>`).join('')}</tbody>
          </table>` : '<p style="font-size:0.8rem;color:#777;">None added.</p>'}</div>
      </div>

      <div class="cs-print-box">
        <div class="cs-print-box-title">RISK RATING MATRIX</div>
        <div class="cs-print-box-body">
          <table class="cs-print-table ra-print-matrix">
            <thead><tr><th>Likelihood</th><th>Insignificant</th><th>Minor</th><th>Moderate</th><th>Major</th><th>Severe</th></tr></thead>
            <tbody>${matrix.map(([label, cells]) => `<tr><td>${label}</td>${[...cells].map((c) => `<td style="background:${colours[c]};text-align:center;font-weight:700;">${c}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
          <p style="font-size:0.8rem;">L = Low &nbsp; M = Medium &nbsp; H = High &nbsp; E = Extreme</p>
        </div>
      </div>

      ${docImagesPrintHtml('ra')}

      <table class="cs-print-table ra-print-signoff-table">
        <thead><tr><th style="width:34%">Installation lead</th><th style="width:42%">Signature</th><th>Date</th></tr></thead>
        <tbody><tr><td>${csEscapeHtml(el.raSignoffDirectorName.value)}</td><td>${raSignatureHtml(el.raSignoffDirectorName.value)}</td><td>${signedOn(el.raSignoffDirectorDate.value)}</td></tr></tbody>
      </table>
      <table class="cs-print-table ra-print-signoff-table">
        <thead><tr><th style="width:34%">Venue representative</th><th style="width:42%">Signature</th><th>Date</th></tr></thead>
        <tbody><tr><td>${csEscapeHtml(el.raSignoffProducerName.value)}</td><td>${raSignatureHtml(el.raSignoffProducerName.value)}</td><td>${signedOn(el.raSignoffProducerDate.value)}</td></tr></tbody>
      </table>
      <p style="font-size:0.8rem;">This assessment must be reviewed if the scope, equipment, venue conditions or working arrangements change. All team members should stop work and report any condition they consider unsafe.</p>
    `;
  }

  // Risk = consequence × likelihood (1–25): the colour band for a score.
  function droneRiskColour(score) {
    const n = parseInt(score, 10);
    if (!n) return '';
    if (n <= 4) return '#8fce7a';
    if (n <= 9) return '#ffe066';
    if (n <= 16) return '#f6a94a';
    return '#e06666';
  }

  function renderDroneRiskAssessmentPrintHtml() {
    const booking = state.riskAssessmentBooking;
    const start = new Date(booking.start_datetime.replace(' ', 'T'));
    const longDate = (d) => d.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
    const shortDate = (v) => (v ? new Date(v + 'T00:00:00').toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }) : '');
    const multiline = (v) => csEscapeHtml(v || '').replace(/\n/g, '<br>');
    const w3wSlug = (booking.what3words || '').replace(/^\/\/\//, '');
    const d = collectDrone();
    const withExpiry = (id, expiry) => `${csEscapeHtml(id)}${expiry ? ` <span class="ra-expiry">(expires ${shortDate(expiry)})</span>` : ''}`;
    const consequences = ['Negligible', 'Minor', 'Moderate', 'Major', 'Catastrophic'];
    const likelihoods = [[5, 'Almost certain'], [4, 'Likely'], [3, 'Possible'], [2, 'Unlikely'], [1, 'Rare']];
    const methodLines = d.method.split('\n').map((l) => l.trim()).filter(Boolean);

    return `
      <div class="doc-print-masthead">
        <div class="doc-print-masthead-text">
          <h1>DRONE RISK ASSESSMENT</h1>
          <p class="cs-day">${csEscapeHtml(booking.title)} — ${longDate(start)}</p>
          ${lastSavedPrintHtml('riskAssessment')}
        </div>
        <img class="doc-print-masthead-logo" src="fuzzy-duck-logo.png" alt="Fuzzy Duck">
      </div>

      <table class="cs-print-table ra-print-header-table">
        <tbody>
          <tr><td class="ra-header-label">Client</td><td>${csEscapeHtml(el.raClientName.value)}</td></tr>
          <tr><td class="ra-header-label">Location</td><td>${csEscapeHtml(booking.location || '')}${booking.what3words ? ` — what3words: <a href="https://what3words.com/${csEscapeHtml(w3wSlug)}">${csEscapeHtml(booking.what3words)}</a>` : ''}</td></tr>
          <tr><td class="ra-header-label">Location contact</td><td>${csEscapeHtml(el.raLocationContact.value)}</td></tr>
          <tr><td class="ra-header-label">Director</td><td>${csEscapeHtml(el.raDirectorName.value)}${el.raDirectorMobile.value ? ' — ' + csEscapeHtml(el.raDirectorMobile.value) : ''}</td></tr>
          <tr><td class="ra-header-label">Production Manager</td><td>${csEscapeHtml(el.raPmName.value)}${el.raPmMobile.value ? ' — ' + csEscapeHtml(el.raPmMobile.value) : ''}</td></tr>
        </tbody>
      </table>

      <div class="cs-print-box">
        <div class="cs-print-box-title">BRIEF DESCRIPTION</div>
        <div class="cs-print-box-body"><p>${multiline(el.raBriefDescription.value)}</p></div>
      </div>

      <div class="cs-print-box">
        <div class="cs-print-box-title">CREW / EXPERTS ENGAGED</div>
        <div class="cs-print-box-body"><p>${multiline(el.raCrewExperts.value)}</p></div>
      </div>

      <div class="cs-print-box">
        <div class="cs-print-box-title">DRONE FLIGHT DETAILS</div>
        <div class="cs-print-box-body">
          <table class="cs-print-table ra-print-header-table">
            <tbody>
              <tr><td class="ra-header-label">Drone operator / pilot</td><td>${csEscapeHtml(d.pilot)}</td></tr>
              <tr><td class="ra-header-label">Operator ID</td><td>${withExpiry(d.operator_id, d.operator_expiry)}</td></tr>
              <tr><td class="ra-header-label">Flyer ID</td><td>${withExpiry(d.flyer_id, d.flyer_expiry)}</td></tr>
              <tr><td class="ra-header-label">Kit</td><td>${csEscapeHtml(d.kit)}</td></tr>
              ${d.notes ? `<tr><td class="ra-header-label">Notes</td><td>${multiline(d.notes)}</td></tr>` : ''}
            </tbody>
          </table>
        </div>
      </div>

      <div class="cs-print-box">
        <div class="cs-print-box-title">RISK MATRIX — RISK = CONSEQUENCE × LIKELIHOOD</div>
        <div class="cs-print-box-body">
          <table class="cs-print-table ra-print-matrix">
            <thead><tr><th>Likelihood</th>${consequences.map((c, i) => `<th>${i + 1} ${c}</th>`).join('')}</tr></thead>
            <tbody>${likelihoods.map(([n, label]) => `<tr><td>${n} ${label}</td>${[1, 2, 3, 4, 5].map((c) => `<td style="background:${droneRiskColour(n * c)};text-align:center;font-weight:700;">${n * c}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
          <p style="font-size:0.8rem;">1–4 Low &nbsp; 5–9 Medium &nbsp; 10–16 High &nbsp; 17–25 Extreme</p>
        </div>
      </div>

      <div class="cs-print-box cs-print-box-breakable">
        <div class="cs-print-box-title">FLIGHT RISK ASSESSMENT CHECKLIST</div>
        <div class="cs-print-box-body">${d.checklist.length ? `
          <table class="cs-print-table ra-print-hazards-table">
            <thead><tr><th style="width:22%">Hazard</th><th>Remedy</th><th style="width:8%">Risk</th></tr></thead>
            <tbody>${d.checklist.map((r) => `
              <tr>
                <td>${csEscapeHtml(r.hazard)}</td>
                <td><ul class="ra-precautions-list">${r.remedy.split('\n').map((p) => p.trim()).filter(Boolean).map((p) => `<li>${csEscapeHtml(p)}</li>`).join('')}</ul></td>
                <td style="text-align:center;font-weight:700;${droneRiskColour(r.risk) ? `background:${droneRiskColour(r.risk)};` : ''}">${csEscapeHtml(r.risk)}</td>
              </tr>`).join('')}</tbody>
          </table>` : '<p style="font-size:0.8rem;color:#777;">None added.</p>'}</div>
      </div>

      <div class="cs-print-box cs-print-box-breakable">
        <div class="cs-print-box-title">PROPOSED FLIGHT PLAN — METHOD STATEMENT</div>
        <div class="cs-print-box-body">
          ${methodLines.map((l) => `<p style="margin:0 0 0.35rem;">${csEscapeHtml(l)}</p>`).join('')}
          ${d.map_note ? `<p><strong>${multiline(d.map_note)}</strong></p>` : ''}
        </div>
      </div>

      <p style="font-size:0.8rem;">Nearest A&amp;E: ${multiline(el.raNearestAe.value)}</p>
      <p style="font-size:0.8rem;">Read alongside the production risk assessment for this shoot, which covers the fire, first aid, welfare and other hazards.</p>

      ${docImagesPrintHtml('drone')}

      <table class="cs-print-table ra-print-signoff-table">
        <thead><tr><th>Director</th><th>Signature</th><th>Date</th></tr></thead>
        <tbody><tr><td>${csEscapeHtml(el.raSignoffDirectorName.value)}</td><td>${raSignatureHtml(el.raSignoffDirectorName.value)}</td><td>${csEscapeHtml(el.raSignoffDirectorDate.value)}</td></tr></tbody>
      </table>
      <table class="cs-print-table ra-print-signoff-table">
        <thead><tr><th>Producer</th><th>Signature</th><th>Date</th></tr></thead>
        <tbody><tr><td>${csEscapeHtml(el.raSignoffProducerName.value)}</td><td>${raSignatureHtml(el.raSignoffProducerName.value)}</td><td>${csEscapeHtml(el.raSignoffProducerDate.value)}</td></tr></tbody>
      </table>
    `;
  }

  function renderRiskAssessmentPrintHtml() {
    if (raIsInstall()) return renderInstallRiskAssessmentPrintHtml();
    const booking = state.riskAssessmentBooking;
    const start = new Date(booking.start_datetime.replace(' ', 'T'));
    const dateLabel = start.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
    const w3wSlug = (booking.what3words || '').replace(/^\/\/\//, '');

    const standardByCategory = {};
    for (const q of RA_STANDARD_QUESTIONS) {
      const row = el.raStandardRows.querySelector(`.ra-standard-row[data-key="${q.key}"]`);
      const answer = row ? row.querySelector('.ra-standard-answer').value : '';
      const detail = row ? row.querySelector('.ra-standard-detail').value.trim() : '';
      (standardByCategory[q.category] = standardByCategory[q.category] || []).push({ question: q.question, answer, detail });
    }
    const standardTable = `
      <table class="cs-print-table ra-print-standard-table">
        <thead><tr><th>Category</th><th>Question</th><th>Detail</th><th>Yes/No</th></tr></thead>
        <tbody>${Object.entries(standardByCategory).map(([category, rows]) => rows.map((r, i) => `
          <tr>
            ${i === 0 ? `<td rowspan="${rows.length}">${csEscapeHtml(category)}</td>` : ''}
            <td>${csEscapeHtml(r.question)}</td>
            <td>${csEscapeHtml(r.detail).replace(/\n/g, '<br>')}</td>
            <td>${csEscapeHtml(r.answer)}</td>
          </tr>`).join('')).join('')}
          <tr><td colspan="2">Nearest A&amp;E</td><td colspan="2">${csEscapeHtml(el.raNearestAe.value).replace(/\n/g, '<br>')}</td></tr>
        </tbody>
      </table>`;

    const hazards = collectCallSheetRows(el.raHazardRows, ['hazard', 'to_whom', 'precautions', 'level']);
    const hazardsTable = hazards.length ? `
      <table class="cs-print-table ra-print-hazards-table">
        <thead><tr><th style="width:16%">Hazard</th><th style="width:12%">To whom</th><th>Precautions required</th><th style="width:6%">Level</th></tr></thead>
        <tbody>${hazards.map((h) => `
          <tr>
            <td>${csEscapeHtml(h.hazard)}</td>
            <td>${csEscapeHtml(h.to_whom)}</td>
            <td><ul class="ra-precautions-list">${h.precautions.split('\n').map((p) => p.trim()).filter(Boolean).map((p) => `<li>${csEscapeHtml(p)}</li>`).join('')}</ul></td>
            <td>${csEscapeHtml(h.level)}</td>
          </tr>`).join('')}</tbody>
      </table>` : '<p style="font-size:0.8rem;color:#777;">None added.</p>';

    const matrixCell = (val) => {
      const colors = { L: '#8fce7a', M: '#ffe066', H: '#f6a94a', E: '#e06666' };
      return `<td style="background:${colors[val]};text-align:center;font-weight:700;">${val}</td>`;
    };
    const matrixHtml = `
      <table class="cs-print-table ra-print-matrix">
        <thead><tr><th>Likelihood</th><th>Insignificant</th><th>Minor</th><th>Moderate</th><th>Major</th><th>Severe</th></tr></thead>
        <tbody>
          <tr><td>Almost certain</td>${matrixCell('M')}${matrixCell('H')}${matrixCell('H')}${matrixCell('E')}${matrixCell('E')}</tr>
          <tr><td>Likely</td>${matrixCell('M')}${matrixCell('M')}${matrixCell('H')}${matrixCell('H')}${matrixCell('E')}</tr>
          <tr><td>Possible</td>${matrixCell('L')}${matrixCell('M')}${matrixCell('M')}${matrixCell('H')}${matrixCell('E')}</tr>
          <tr><td>Unlikely</td>${matrixCell('L')}${matrixCell('M')}${matrixCell('M')}${matrixCell('M')}${matrixCell('H')}</tr>
          <tr><td>Rare</td>${matrixCell('L')}${matrixCell('L')}${matrixCell('M')}${matrixCell('M')}${matrixCell('H')}</tr>
        </tbody>
      </table>`;

    return `
      <div class="doc-print-masthead">
        <div class="doc-print-masthead-text">
          <h1>PRODUCTION RISK ASSESSMENT</h1>
          <p class="cs-day">${csEscapeHtml(booking.title)} — ${dateLabel}</p>
          ${lastSavedPrintHtml('riskAssessment')}
        </div>
        <img class="doc-print-masthead-logo" src="fuzzy-duck-logo.png" alt="Fuzzy Duck">
      </div>

      <table class="cs-print-table ra-print-header-table">
        <tbody>
          <tr><td class="ra-header-label">Client</td><td>${csEscapeHtml(el.raClientName.value)}</td></tr>
          <tr><td class="ra-header-label">Location address</td><td>${csEscapeHtml(booking.location || '')}${booking.what3words ? ` — what3words: <a href="https://what3words.com/${csEscapeHtml(w3wSlug)}">${csEscapeHtml(booking.what3words)}</a>` : ''}</td></tr>
          <tr><td class="ra-header-label">Location contact</td><td>${csEscapeHtml(el.raLocationContact.value)}</td></tr>
          <tr><td class="ra-header-label">Director</td><td>${csEscapeHtml(el.raDirectorName.value)}${el.raDirectorEmail.value ? ' — ' + csEscapeHtml(el.raDirectorEmail.value) : ''}${el.raDirectorMobile.value ? ' — ' + csEscapeHtml(el.raDirectorMobile.value) : ''}</td></tr>
          <tr><td class="ra-header-label">Production Manager</td><td>${csEscapeHtml(el.raPmName.value)}${el.raPmEmail.value ? ' — ' + csEscapeHtml(el.raPmEmail.value) : ''}${el.raPmMobile.value ? ' — ' + csEscapeHtml(el.raPmMobile.value) : ''}</td></tr>
        </tbody>
      </table>

      <div class="cs-print-box">
        <div class="cs-print-box-title">BRIEF DESCRIPTION</div>
        <div class="cs-print-box-body"><p>${csEscapeHtml(el.raBriefDescription.value).replace(/\n/g, '<br>')}</p></div>
      </div>

      <div class="cs-print-box">
        <div class="cs-print-box-title">CREW / EXPERTS ENGAGED</div>
        <div class="cs-print-box-body"><p>${csEscapeHtml(el.raCrewExperts.value).replace(/\n/g, '<br>')}</p></div>
      </div>

      <div class="cs-print-box cs-print-box-breakable">
        <div class="cs-print-box-title">FIRE, FIRST AID, EMERGENCY &amp; WELFARE ARRANGEMENTS</div>
        <div class="cs-print-box-body">${standardTable}</div>
      </div>

      <div class="cs-print-box cs-print-box-breakable">
        <div class="cs-print-box-title">HAZARDS IDENTIFIED / RISKS ARISING</div>
        <div class="cs-print-box-body">${hazardsTable}${raIsDrone() ? '<p style="font-size:0.8rem;"><strong>Drone flight:</strong> covered by the separate drone risk assessment for this shoot.</p>' : ''}</div>
      </div>

      <div class="cs-print-box">
        <div class="cs-print-box-title">CONSEQUENCES / LIKELIHOOD</div>
        <div class="cs-print-box-body">${matrixHtml}</div>
      </div>

      ${docImagesPrintHtml('ra')}

      <table class="cs-print-table ra-print-signoff-table">
        <thead><tr><th>Director</th><th>Signature</th><th>Date</th></tr></thead>
        <tbody><tr><td>${csEscapeHtml(el.raSignoffDirectorName.value)}</td><td>${raSignatureHtml(el.raSignoffDirectorName.value)}</td><td>${csEscapeHtml(el.raSignoffDirectorDate.value)}</td></tr></tbody>
      </table>
      <table class="cs-print-table ra-print-signoff-table">
        <thead><tr><th>Producer</th><th>Signature</th><th>Date</th></tr></thead>
        <tbody><tr><td>${csEscapeHtml(el.raSignoffProducerName.value)}</td><td>${raSignatureHtml(el.raSignoffProducerName.value)}</td><td>${csEscapeHtml(el.raSignoffProducerDate.value)}</td></tr></tbody>
      </table>
    `;
  }

  function onPrintRiskAssessmentClick() {
    if (!state.riskAssessmentBooking) return;
    triggerDocumentPrint(el.riskAssessmentPrintArea, renderRiskAssessmentPrintHtml(), [],
      docFileName(state.riskAssessmentBooking, raIsInstall() ? 'InstallRiskAss' : 'RiskAss'));
  }

  function onPrintDroneRiskAssessmentClick() {
    if (!state.riskAssessmentBooking || !raIsDrone()) return;
    triggerDocumentPrint(el.riskAssessmentPrintArea, renderDroneRiskAssessmentPrintHtml(), [],
      docFileName(state.riskAssessmentBooking, 'DroneRiskAss'));
  }

  async function onUnconfirmClick() {
    if (!state.editingId) return;
    el.unconfirmBookingBtn.disabled = true;
    try {
      const data = await apiPost(`api/bookings_unconfirm.php?id=${state.editingId}`);
      await refreshBookings();
      const updated = findLoadedBooking(state.editingId);
      if (updated) openEditModal(updated);
      showSyncResults(data.results);
    } catch (err) {
      showFormError(err.message);
    } finally {
      el.unconfirmBookingBtn.disabled = false;
    }
  }

  async function onDeleteClick() {
    if (!state.editingId) return;
    if (!confirm('Remove this booking?')) return;
    try {
      await apiPost(`api/bookings_cancel.php?id=${state.editingId}`);
      closeModal();
      await refreshBookings();
    } catch (err) {
      showFormError(err.message);
    }
  }

  function switchView(view) {
    state.currentView = view;
    const isWeek = view === 'week';
    const isMonth = view === 'month';
    const isPeople = view === 'people';
    const isAdmin = view === 'admin';
    el.viewWeekBtn.classList.toggle('active', isWeek);
    el.viewMonthBtn.classList.toggle('active', isMonth);
    el.viewPeopleBtn.classList.toggle('active', isPeople);
    el.viewAdminBtn.classList.toggle('active', isAdmin);
    el.weekBody.classList.toggle('hidden', !isWeek);
    el.weekControls.classList.toggle('hidden', !isWeek);
    el.weekLegend.classList.toggle('hidden', !isWeek && !isMonth);
    el.addBookingBtn.classList.toggle('hidden', !isWeek && !isMonth);
    el.downloadWeekBtn.classList.toggle('hidden', !isWeek);
    el.monthView.classList.toggle('hidden', !isMonth);
    el.peopleView.classList.toggle('hidden', !isPeople);
    el.adminView.classList.toggle('hidden', !isAdmin);
    el.kitUsagePanel.classList.toggle('hidden', !isWeek);
    if (isPeople) loadPeopleTable();
    if (isAdmin) switchAdminSubView(state.adminSubView);
    if (isMonth) loadMonth();
  }

  function switchAdminSubView(subView) {
    state.adminSubView = subView;
    const isClients = subView === 'clients';
    const isKitUsage = subView === 'kitUsage';
    const isBlockedDays = subView === 'blockedDays';
    const isNeedsPrep = subView === 'needsPrep';
    el.adminTabClientsBtn.classList.toggle('active', isClients);
    el.adminTabKitUsageBtn.classList.toggle('active', isKitUsage);
    el.adminTabBlockedDaysBtn.classList.toggle('active', isBlockedDays);
    el.adminTabNeedsPrepBtn.classList.toggle('active', isNeedsPrep);
    el.clientsView.classList.toggle('hidden', !isClients);
    el.kitUsagePageView.classList.toggle('hidden', !isKitUsage);
    el.blockedDaysView.classList.toggle('hidden', !isBlockedDays);
    el.needsPrepView.classList.toggle('hidden', !isNeedsPrep);
    if (isClients) loadClientsTable();
    if (isKitUsage) loadKitUsagePage();
    if (isBlockedDays) loadBlockedDaysTable();
    if (isNeedsPrep) loadNeedsPrepTable();
  }

  function hidePersonFormError() {
    el.personFormError.classList.add('hidden');
  }

  function showPersonFormError(message) {
    el.personFormError.textContent = message;
    el.personFormError.classList.remove('hidden');
  }

  async function loadPeopleTable() {
    const people = await apiGet('api/people_list.php?include_inactive=1');
    el.peopleTableBody.innerHTML = '';
    // Every other person (and their unavailable-days panel) is shaded.
    people.forEach((person, i) => {
      const row = buildPersonRow(person);
      const panel = buildUnavailablePanelRow(person);
      if (i % 2) { row.classList.add('person-alt'); panel.classList.add('person-alt'); }
      el.peopleTableBody.appendChild(row);
      el.peopleTableBody.appendChild(panel);
    });
  }

  function buildUnavailablePanelRow(person) {
    const tr = document.createElement('tr');
    tr.className = 'unavailable-panel-row hidden';

    const td = document.createElement('td');
    td.colSpan = 8;

    const panel = document.createElement('div');
    panel.className = 'unavailable-panel';

    const list = document.createElement('div');
    list.className = 'unavailable-list';
    panel.appendChild(list);

    const form = document.createElement('form');
    form.className = 'unavailable-form';

    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.required = true;

    const periodSelect = document.createElement('select');
    for (const [value, label] of [['all_day', 'All day'], ['am', 'Morning (AM)'], ['pm', 'Afternoon (PM)']]) {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = label;
      periodSelect.appendChild(opt);
    }

    const reasonInput = document.createElement('input');
    reasonInput.type = 'text';
    reasonInput.placeholder = 'Reason (optional)';

    const addBtn = document.createElement('button');
    addBtn.type = 'submit';
    addBtn.className = 'primary';
    addBtn.textContent = `Mark ${person.name.split(' ')[0]} unavailable`;

    form.appendChild(dateInput);
    form.appendChild(periodSelect);
    form.appendChild(reasonInput);
    form.appendChild(addBtn);

    const errorEl = document.createElement('p');
    errorEl.className = 'form-error hidden';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorEl.classList.add('hidden');
      try {
        await apiPost('api/person_unavailable_create.php', {
          person_id: person.id,
          day: dateInput.value,
          period: periodSelect.value,
          reason: reasonInput.value.trim(),
        });
        dateInput.value = '';
        periodSelect.value = 'all_day';
        reasonInput.value = '';
        await refreshUnavailablePanel(list, person);
        await loadUnavailability();
        await refreshBookings();
      } catch (err) {
        errorEl.textContent = err.message;
        errorEl.classList.remove('hidden');
      }
    });

    panel.appendChild(form);
    panel.appendChild(errorEl);

    const recurringHeading = document.createElement('h4');
    recurringHeading.className = 'unavailable-panel-subheading';
    recurringHeading.textContent = 'Recurring weekly';
    panel.appendChild(recurringHeading);

    const recurringList = document.createElement('div');
    recurringList.className = 'unavailable-list recurring-list';
    panel.appendChild(recurringList);

    const recurringForm = document.createElement('form');
    recurringForm.className = 'unavailable-form';

    const weekdaySelect = document.createElement('select');
    WEEKDAY_LABELS.forEach((label, i) => {
      const opt = document.createElement('option');
      opt.value = String(i + 1);
      opt.textContent = label;
      weekdaySelect.appendChild(opt);
    });

    const recurringPeriodSelect = document.createElement('select');
    for (const [value, label] of [['all_day', 'All day'], ['am', 'Morning (AM)'], ['pm', 'Afternoon (PM)']]) {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = label;
      recurringPeriodSelect.appendChild(opt);
    }

    const intervalSelect = document.createElement('select');
    for (const [value, label] of [['1', 'Every week'], ['2', 'Every 2 weeks'], ['3', 'Every 3 weeks'], ['4', 'Every 4 weeks']]) {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = label;
      intervalSelect.appendChild(opt);
    }

    const anchorDateInput = document.createElement('input');
    anchorDateInput.type = 'date';
    anchorDateInput.title = 'Starting date (which week the pattern counts from)';
    anchorDateInput.classList.add('hidden');

    intervalSelect.addEventListener('change', () => {
      anchorDateInput.classList.toggle('hidden', intervalSelect.value === '1');
      anchorDateInput.required = intervalSelect.value !== '1';
    });

    const recurringReasonInput = document.createElement('input');
    recurringReasonInput.type = 'text';
    recurringReasonInput.placeholder = 'Reason (optional)';

    const recurringAddBtn = document.createElement('button');
    recurringAddBtn.type = 'submit';
    recurringAddBtn.className = 'primary';
    recurringAddBtn.textContent = `Add recurring rule`;

    recurringForm.appendChild(weekdaySelect);
    recurringForm.appendChild(intervalSelect);
    recurringForm.appendChild(anchorDateInput);
    recurringForm.appendChild(recurringReasonInput);
    recurringForm.appendChild(recurringAddBtn);

    const recurringErrorEl = document.createElement('p');
    recurringErrorEl.className = 'form-error hidden';

    recurringForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      recurringErrorEl.classList.add('hidden');
      try {
        await apiPost('api/person_recurring_unavailable_create.php', {
          person_id: person.id,
          weekday: Number(weekdaySelect.value),
          interval_weeks: Number(intervalSelect.value),
          anchor_date: intervalSelect.value !== '1' ? anchorDateInput.value : '',
          period: recurringPeriodSelect.value,
          reason: recurringReasonInput.value.trim(),
        });
        recurringReasonInput.value = '';
        recurringPeriodSelect.value = 'all_day';
        intervalSelect.value = '1';
        anchorDateInput.value = '';
        anchorDateInput.classList.add('hidden');
        await refreshRecurringPanel(recurringList, person);
        await loadRecurringUnavailability();
        await refreshBookings();
      } catch (err) {
        recurringErrorEl.textContent = err.message;
        recurringErrorEl.classList.remove('hidden');
      }
    });

    panel.appendChild(recurringForm);
    panel.appendChild(recurringErrorEl);

    td.appendChild(panel);
    tr.appendChild(td);
    return tr;
  }

  async function refreshUnavailablePanel(list, person) {
    list.innerHTML = '';
    const rows = await apiGet(`api/person_unavailable_list.php?person_id=${person.id}`);
    if (!rows.length) {
      const empty = document.createElement('p');
      empty.className = 'muted-note';
      empty.textContent = 'No unavailable days recorded.';
      list.appendChild(empty);
      return;
    }
    for (const r of rows) {
      const item = document.createElement('div');
      item.className = 'unavailable-item';
      const label = document.createElement('span');
      const d = new Date(r.day + 'T00:00:00');
      const periodSuffix = r.period !== 'all_day' ? ` (${UNAVAILABLE_PERIOD_LABELS[r.period]})` : '';
      label.textContent = d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) +
        periodSuffix + (r.reason ? ` — ${r.reason}` : '');
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.textContent = 'Remove';
      removeBtn.addEventListener('click', async () => {
        await apiPost(`api/person_unavailable_delete.php?id=${r.id}`);
        await refreshUnavailablePanel(list, person);
        await loadUnavailability();
        await refreshBookings();
      });
      item.appendChild(label);
      item.appendChild(removeBtn);
      list.appendChild(item);
    }
  }

  async function refreshRecurringPanel(list, person) {
    list.innerHTML = '';
    const rows = await apiGet(`api/person_recurring_unavailable_list.php?person_id=${person.id}`);
    if (!rows.length) {
      const empty = document.createElement('p');
      empty.className = 'muted-note';
      empty.textContent = 'No recurring rules.';
      list.appendChild(empty);
      return;
    }
    for (const r of rows) {
      const item = document.createElement('div');
      item.className = 'unavailable-item';
      const label = document.createElement('span');
      const periodSuffix = r.period !== 'all_day' ? ` (${UNAVAILABLE_PERIOD_LABELS[r.period]})` : '';
      const cadence = r.interval_weeks > 1
        ? `Every ${r.interval_weeks} weeks on ${WEEKDAY_LABELS[r.weekday - 1]} (from ${r.anchor_date})`
        : `Every ${WEEKDAY_LABELS[r.weekday - 1]}`;
      label.textContent = cadence + periodSuffix + (r.reason ? ` — ${r.reason}` : '');
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.textContent = 'Remove';
      removeBtn.addEventListener('click', async () => {
        await apiPost(`api/person_recurring_unavailable_delete.php?id=${r.id}`);
        await refreshRecurringPanel(list, person);
        await loadRecurringUnavailability();
        await refreshBookings();
      });
      item.appendChild(label);
      item.appendChild(removeBtn);
      list.appendChild(item);
    }
  }

  function buildAvatarEl(name, extraClass, personId) {
    const el = document.createElement('span');
    el.className = 'avatar-circle' + (extraClass ? ' ' + extraClass : '');
    el.style.backgroundColor = colorForPerson(personId, name);
    el.textContent = initialsForName(name);
    return el;
  }

  function buildUnavailableBadge(dateIso) {
    const unavailable = unavailableEntriesForDate(dateIso);
    if (!unavailable.length) return null;
    const badge = document.createElement('div');
    badge.className = 'day-unavailable-row';
    const names = unavailable.map((u) => {
      const first = u.person_name.split(' ')[0];
      return u.period !== 'all_day' ? `${first} (${UNAVAILABLE_PERIOD_LABELS[u.period]})` : first;
    }).join(', ');
    badge.textContent = `⛔ ${names} unavailable`;
    badge.title = unavailable.map((u) => {
      const periodSuffix = u.period !== 'all_day' ? ` (${UNAVAILABLE_PERIOD_LABELS[u.period]})` : '';
      return `${u.person_name}${periodSuffix}${u.reason ? ': ' + u.reason : ''}`;
    }).join('\n');
    return badge;
  }

  function buildPersonRow(person) {
    const row = document.createElement('tr');

    const nameCell = document.createElement('td');
    nameCell.className = 'name-cell';
    nameCell.appendChild(buildAvatarEl(person.name, 'avatar-sm', person.id));
    nameCell.appendChild(document.createTextNode(person.name));

    const roleCell = document.createElement('td');
    roleCell.textContent = person.role || '';

    const emailCell = document.createElement('td');
    emailCell.textContent = person.email;

    const phoneCell = document.createElement('td');
    phoneCell.textContent = person.phone || '';

    const regCell = document.createElement('td');
    regCell.textContent = person.car_reg || '';

    const shooterCell = document.createElement('td');
    const shooterCheckbox = document.createElement('input');
    shooterCheckbox.type = 'checkbox';
    shooterCheckbox.checked = !!person.is_main_shooter;
    shooterCheckbox.addEventListener('change', async () => {
      try {
        await apiPost(`api/people_update.php?id=${person.id}`, { is_main_shooter: shooterCheckbox.checked });
      } catch (err) {
        alert(err.message);
        shooterCheckbox.checked = !shooterCheckbox.checked;
      }
    });
    shooterCell.appendChild(shooterCheckbox);

    const statusCell = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = `status-pill ${person.active ? 'active' : 'inactive'}`;
    pill.textContent = person.active ? 'Active' : 'Inactive';
    statusCell.appendChild(pill);

    const actionsCell = document.createElement('td');
    actionsCell.className = 'actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => enterEditMode(row, person));

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.textContent = person.active ? 'Deactivate' : 'Reactivate';
    toggleBtn.addEventListener('click', async () => {
      await apiPost(`api/people_deactivate.php?id=${person.id}`, { active: !person.active });
      await loadPeopleTable();
      await loadPeople();
      await loadPersonColors();
    });

    const unavailBtn = document.createElement('button');
    unavailBtn.type = 'button';
    unavailBtn.textContent = 'Unavailable days';
    unavailBtn.addEventListener('click', () => {
      const panelRow = row.nextElementSibling;
      const nowVisible = panelRow.classList.toggle('hidden') === false;
      if (nowVisible) {
        refreshUnavailablePanel(panelRow.querySelector('.unavailable-list'), person);
        refreshRecurringPanel(panelRow.querySelector('.recurring-list'), person);
      }
    });

    actionsCell.appendChild(editBtn);
    actionsCell.appendChild(toggleBtn);
    actionsCell.appendChild(unavailBtn);

    row.appendChild(nameCell);
    row.appendChild(roleCell);
    row.appendChild(emailCell);
    row.appendChild(phoneCell);
    row.appendChild(regCell);
    row.appendChild(shooterCell);
    row.appendChild(statusCell);
    row.appendChild(actionsCell);
    return row;
  }

  function enterEditMode(row, person) {
    row.innerHTML = '';

    const nameCell = document.createElement('td');
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.value = person.name;
    nameCell.appendChild(nameInput);

    const roleCell = document.createElement('td');
    const roleInput = document.createElement('input');
    roleInput.type = 'text';
    roleInput.value = person.role || '';
    roleCell.appendChild(roleInput);

    const emailCell = document.createElement('td');
    const emailInput = document.createElement('input');
    emailInput.type = 'email';
    emailInput.value = person.email;
    emailCell.appendChild(emailInput);

    const phoneCell = document.createElement('td');
    const phoneInput = document.createElement('input');
    phoneInput.type = 'tel';
    phoneInput.value = person.phone || '';
    phoneCell.appendChild(phoneInput);

    const regCell = document.createElement('td');
    const regInput = document.createElement('input');
    regInput.type = 'text';
    regInput.value = person.car_reg || '';
    regInput.style.maxWidth = '110px';
    regCell.appendChild(regInput);

    const shooterCell = document.createElement('td');
    const shooterInput = document.createElement('input');
    shooterInput.type = 'checkbox';
    shooterInput.checked = !!person.is_main_shooter;
    shooterCell.appendChild(shooterInput);

    const statusCell = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = `status-pill ${person.active ? 'active' : 'inactive'}`;
    pill.textContent = person.active ? 'Active' : 'Inactive';
    statusCell.appendChild(pill);

    const actionsCell = document.createElement('td');
    actionsCell.className = 'actions';

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'primary';
    saveBtn.textContent = 'Save';
    saveBtn.addEventListener('click', async () => {
      try {
        await apiPost(`api/people_update.php?id=${person.id}`, {
          name: nameInput.value.trim(),
          role: roleInput.value.trim(),
          email: emailInput.value.trim(),
          phone: phoneInput.value.trim(),
          car_reg: regInput.value.trim(),
          is_main_shooter: shooterInput.checked,
        });
        await loadPeopleTable();
        await loadPeople();
        await loadPersonColors();
      } catch (err) {
        alert(err.message);
      }
    });

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => loadPeopleTable());

    actionsCell.appendChild(saveBtn);
    actionsCell.appendChild(cancelBtn);

    row.appendChild(nameCell);
    row.appendChild(roleCell);
    row.appendChild(emailCell);
    row.appendChild(phoneCell);
    row.appendChild(regCell);
    row.appendChild(shooterCell);
    row.appendChild(statusCell);
    row.appendChild(actionsCell);
  }

  async function onPersonFormSubmit(e) {
    e.preventDefault();
    hidePersonFormError();
    try {
      await apiPost('api/people_create.php', {
        name: el.personName.value.trim(),
        role: el.personRole.value.trim(),
        email: el.personEmail.value.trim(),
        phone: el.personPhone.value.trim(),
        car_reg: el.personCarReg.value.trim(),
        is_main_shooter: el.personIsMainShooter.checked,
      });
      el.personForm.reset();
      await loadPeopleTable();
      await loadPeople();
      await loadPersonColors();
    } catch (err) {
      showPersonFormError(err.message);
    }
  }

  function hideClientFormError() {
    el.clientFormError.classList.add('hidden');
  }

  function showClientFormError(message) {
    el.clientFormError.textContent = message;
    el.clientFormError.classList.remove('hidden');
  }

  async function loadClientsTable() {
    const clients = await apiGet('api/clients_list.php?include_inactive=1');
    el.clientsTableBody.innerHTML = '';
    for (const client of clients) {
      el.clientsTableBody.appendChild(buildClientRow(client));
    }
  }

  function buildClientLogoEl(client) {
    if (client.logo_path) {
      const img = document.createElement('img');
      img.className = 'client-logo-thumb';
      img.src = client.logo_path;
      img.alt = client.name;
      return img;
    }
    const placeholder = document.createElement('span');
    placeholder.className = 'client-logo-placeholder';
    placeholder.textContent = 'No logo';
    return placeholder;
  }

  function buildClientRow(client) {
    const row = document.createElement('tr');

    const logoCell = document.createElement('td');
    logoCell.appendChild(buildClientLogoEl(client));

    const nameCell = document.createElement('td');
    nameCell.textContent = client.name;

    const statusCell = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = `status-pill ${client.active ? 'active' : 'inactive'}`;
    pill.textContent = client.active ? 'Active' : 'Inactive';
    statusCell.appendChild(pill);

    const actionsCell = document.createElement('td');
    actionsCell.className = 'actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => enterClientEditMode(row, client));

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.textContent = client.active ? 'Deactivate' : 'Reactivate';
    toggleBtn.addEventListener('click', async () => {
      await apiPost(`api/clients_deactivate.php?id=${client.id}`, { active: !client.active });
      await loadClientsTable();
      await loadClients();
    });

    actionsCell.appendChild(editBtn);
    actionsCell.appendChild(toggleBtn);

    row.appendChild(logoCell);
    row.appendChild(nameCell);
    row.appendChild(statusCell);
    row.appendChild(actionsCell);
    return row;
  }

  function enterClientEditMode(row, client) {
    row.innerHTML = '';

    const logoCell = document.createElement('td');
    logoCell.appendChild(buildClientLogoEl(client));
    const logoInput = document.createElement('input');
    logoInput.type = 'file';
    logoInput.accept = 'image/png,image/jpeg,image/gif,image/webp';
    logoInput.style.marginTop = '4px';
    logoInput.style.width = '110px';
    logoCell.appendChild(logoInput);

    const nameCell = document.createElement('td');
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.value = client.name;
    nameCell.appendChild(nameInput);

    const statusCell = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = `status-pill ${client.active ? 'active' : 'inactive'}`;
    pill.textContent = client.active ? 'Active' : 'Inactive';
    statusCell.appendChild(pill);

    const actionsCell = document.createElement('td');
    actionsCell.className = 'actions';

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'primary';
    saveBtn.textContent = 'Save';
    saveBtn.addEventListener('click', async () => {
      try {
        const formData = new FormData();
        formData.append('name', nameInput.value.trim());
        if (logoInput.files[0]) formData.append('logo', logoInput.files[0]);
        await apiPostForm(`api/clients_update.php?id=${client.id}`, formData);
        await loadClientsTable();
        await loadClients();
      } catch (err) {
        alert(err.message);
      }
    });

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => loadClientsTable());

    actionsCell.appendChild(saveBtn);
    actionsCell.appendChild(cancelBtn);

    row.appendChild(logoCell);
    row.appendChild(nameCell);
    row.appendChild(statusCell);
    row.appendChild(actionsCell);
  }

  async function onClientFormSubmit(e) {
    e.preventDefault();
    hideClientFormError();
    try {
      const formData = new FormData();
      formData.append('name', el.clientName.value.trim());
      if (el.clientLogo.files[0]) formData.append('logo', el.clientLogo.files[0]);
      await apiPostForm('api/clients_create.php', formData);
      el.clientForm.reset();
      await loadClientsTable();
      await loadClients();
    } catch (err) {
      showClientFormError(err.message);
    }
  }

  el.viewWeekBtn.addEventListener('click', () => switchView('week'));
  el.viewMonthBtn.addEventListener('click', () => switchView('month'));
  el.prevMonth.addEventListener('click', () => shiftMonth(-1));
  el.nextMonth.addEventListener('click', () => shiftMonth(1));
  el.thisMonthBtn.addEventListener('click', () => {
    state.monthStr = currentMonthStr(new Date());
    loadMonth();
  });
  el.filterPerson.addEventListener('change', onFilterChange);
  el.filterClient.addEventListener('change', onFilterChange);
  el.filterKit.addEventListener('change', onFilterChange);
  el.clearFiltersBtn.addEventListener('click', clearFilters);
  el.viewPeopleBtn.addEventListener('click', () => switchView('people'));
  el.viewAdminBtn.addEventListener('click', () => switchView('admin'));
  el.adminTabClientsBtn.addEventListener('click', () => switchAdminSubView('clients'));
  el.adminTabKitUsageBtn.addEventListener('click', () => switchAdminSubView('kitUsage'));
  el.adminTabBlockedDaysBtn.addEventListener('click', () => switchAdminSubView('blockedDays'));
  el.adminTabNeedsPrepBtn.addEventListener('click', () => switchAdminSubView('needsPrep'));
  el.kitUsagePrevMonth.addEventListener('click', () => shiftKitUsagePageMonth(-1));
  el.kitUsageNextMonth.addEventListener('click', () => shiftKitUsagePageMonth(1));
  el.kitUsageThisMonth.addEventListener('click', () => {
    state.kitUsagePageMonth = currentMonthStr(new Date());
    loadKitUsagePage();
  });
  el.blockedDayForm.addEventListener('submit', onBlockedDayFormSubmit);
  el.clientForm.addEventListener('submit', onClientFormSubmit);
  el.fieldLocation.addEventListener('input', updateLocationMapsLink);
  if (el.fieldJobNumber) {
    el.fieldJobNumber.addEventListener('input', updateJobHint);
    loadLiveJobs();
  }
  el.fieldWhat3Words.addEventListener('input', updateWhat3WordsLink);
  el.fieldShootPrepFolderUrl.addEventListener('input', updateShootPrepFolderLink);
  el.fieldDate.addEventListener('input', () => {
    el.fieldEndDate.min = el.fieldDate.value;
    scheduleConflictCheck();
  });
  el.fieldEndDate.addEventListener('input', scheduleConflictCheck);
  el.fieldStart.addEventListener('input', scheduleConflictCheck);
  el.fieldEnd.addEventListener('input', scheduleConflictCheck);
  el.fieldAttendees.addEventListener('change', scheduleConflictCheck);
  for (const item of CHECKLIST_ITEMS) {
    el['fieldChecklist' + item.elKey + 'Url'].addEventListener('input', () => updateChecklistUrlLink(item));
  }
  el.fieldChecklistShotListNa.addEventListener('change', updateShotListNaState);
  el.fieldChecklistCallSheetNa.addEventListener('change', updateCallSheetNaState);
  el.openAllDocsBtn.addEventListener('click', openAllAttachedDocuments);
  el.downloadAllDocsBtn.addEventListener('click', downloadAllPaperwork);
  el.personForm.addEventListener('submit', onPersonFormSubmit);

  el.prevWeek.addEventListener('click', () => { state.weekStart = addDays(state.weekStart, -7); loadWeek(); });
  el.nextWeek.addEventListener('click', () => { state.weekStart = addDays(state.weekStart, 7); loadWeek(); });
  el.todayBtn.addEventListener('click', () => { state.weekStart = mondayOf(new Date()); loadWeek(); });
  el.addBookingBtn.addEventListener('click', () => openAddModal(new Date()));
  // An install has no shots to list, and no kit.
  el.fieldBookingType.addEventListener('change', () => {
    showKitForType();
    if (el.fieldBookingType.value === 'install' && !el.fieldChecklistShotList.checked) {
      el.fieldChecklistShotListNa.checked = true;
      updateShotListNaState();
    }
    updateJobHint();
  });
  el.downloadWeekBtn.addEventListener('click', () => window.print());
  el.cancelModalBtn.addEventListener('click', closeModal);
  el.modalBackdrop.addEventListener('click', (e) => { if (e.target === el.modalBackdrop) closeModal(); });
  el.bookingForm.addEventListener('submit', onFormSubmit);
  el.deleteBookingBtn.addEventListener('click', onDeleteClick);
  el.confirmBookingBtn.addEventListener('click', onConfirmClick);
  el.unconfirmBookingBtn.addEventListener('click', onUnconfirmClick);
  el.emailConfirmationBtn.addEventListener('click', onEmailConfirmationClick);
  el.emailCallSheetBtn.addEventListener('click', onEmailCallSheetClick);
  el.cancelEmailPreviewBtn.addEventListener('click', closeEmailPreview);
  el.sendEmailPreviewBtn.addEventListener('click', onSendEmailPreviewClick);
  el.emailPreviewBackdrop.addEventListener('click', (e) => { if (e.target === el.emailPreviewBackdrop) closeEmailPreview(); });
  el.openCallSheetBtn.addEventListener('click', () => openBookingDoc(openCallSheet, el.openCallSheetBtn));
  el.cancelCallSheetBtn.addEventListener('click', closeCallSheet);
  el.saveCallSheetBtn.addEventListener('click', saveCallSheet);
  el.printCallSheetBtn.addEventListener('click', onPrintCallSheetClick);
  el.csFetchWeatherBtn.addEventListener('click', fetchLiveWeather);
  el.csFindHospitalBtn.addEventListener('click', () => onFindHospitalClick(state.callSheetBooking, el.csNearestAe, el.csFindHospitalBtn, el.csHospitalError, el.csHospitalCandidates, el.csUseHospitalBtn, 'csHospitalChoice'));
  el.csUseHospitalBtn.addEventListener('click', () => onUseHospitalClick(el.csNearestAe, el.csHospitalCandidates));
  el.csLoadMapBtn.addEventListener('click', onLoadMapClick);
  el.raFindHospitalBtn.addEventListener('click', () => onFindHospitalClick(state.riskAssessmentBooking, el.raNearestAe, el.raFindHospitalBtn, el.raHospitalError, el.raHospitalCandidates, el.raUseHospitalBtn, 'raHospitalChoice'));
  el.raUseHospitalBtn.addEventListener('click', () => onUseHospitalClick(el.raNearestAe, el.raHospitalCandidates));
  el.csWeatherSummary.addEventListener('input', () => {
    el.csWeatherIcons.value = '';
    el.csWeatherLocation.value = '';
    updateWeatherLocationNote();
    renderWeatherIconPreview(null, '');
  });
  el.callSheetBackdrop.addEventListener('click', (e) => { if (e.target === el.callSheetBackdrop) closeCallSheet(); });
  el.csCopyFromBtn.addEventListener('click', onCopyFromCallSheetClick);
  el.csAddProductionRow.addEventListener('click', () => buildCrewRow({}));
  document.getElementById('csImageInput').addEventListener('change', (e) => addDocImageFiles('cs', e.target));
  document.getElementById('raImageInput').addEventListener('change', (e) => addDocImageFiles('ra', e.target));
  document.getElementById('raDroneImageInput').addEventListener('change', (e) => addDocImageFiles('drone', e.target));
  document.getElementById('printDroneRiskAssessmentBtn').addEventListener('click', onPrintDroneRiskAssessmentClick);
  document.getElementById('csAddDefaultKitBtn').addEventListener('click', addDefaultKitLine);
  document.getElementById('csSaveDefaultKitBtn').addEventListener('click', saveDefaultKitLine);
  document.getElementById('raIsDrone').addEventListener('change', () => {
    if (raIsDrone()) fillDroneDefaultsIfEmpty();
    applyRaKind();
  });
  document.getElementById('raAddDroneChecklistRow').addEventListener('click', () => buildCallSheetFieldRow(document.getElementById('raDroneChecklistRows'), RA_DRONE_FIELDS, {}));
  document.getElementById('raDroneRememberBtn').addEventListener('click', rememberDronePilot);
  el.csAddClientRow.addEventListener('click', () => buildCallSheetFieldRow(el.csClientRows, CS_PERSON_FIELDS, {}));
  el.csAddEquipmentRow.addEventListener('click', () => buildCallSheetFieldRow(el.csEquipmentRows, CS_EQUIPMENT_FIELDS, {}));
  el.csAddScheduleRow.addEventListener('click', () => buildCallSheetFieldRow(el.csScheduleRows, CS_SCHEDULE_FIELDS, {}));
  el.openShotListBtn.addEventListener('click', () => openBookingDoc(openShotList, el.openShotListBtn));
  el.cancelShotListBtn.addEventListener('click', closeShotList);
  el.saveShotListBtn.addEventListener('click', saveShotList);
  el.printShotListBtn.addEventListener('click', onPrintShotListClick);
  el.shotListBackdrop.addEventListener('click', (e) => { if (e.target === el.shotListBackdrop) closeShotList(); });
  el.slAddSection.addEventListener('click', () => buildShotListSection({}));

  el.openRiskAssessmentBtn.addEventListener('click', () => openBookingDoc(openRiskAssessment, el.openRiskAssessmentBtn));
  el.cancelRiskAssessmentBtn.addEventListener('click', closeRiskAssessment);
  el.saveRiskAssessmentBtn.addEventListener('click', saveRiskAssessment);

  // Standalone docs edit their placeholder booking's location directly, so the
  // hospital/weather lookups and printed address use it before saving.
  el.csLocation.addEventListener('input', () => { if (state.callSheetBooking) state.callSheetBooking.location = el.csLocation.value.trim(); });
  el.csWhat3Words.addEventListener('input', () => { if (state.callSheetBooking) state.callSheetBooking.what3words = el.csWhat3Words.value.trim(); });
  el.raLocation.addEventListener('input', () => { if (state.riskAssessmentBooking) state.riskAssessmentBooking.location = el.raLocation.value.trim(); });
  el.raWhat3Words.addEventListener('input', () => { if (state.riskAssessmentBooking) state.riskAssessmentBooking.what3words = el.raWhat3Words.value.trim(); });
  el.printRiskAssessmentBtn.addEventListener('click', onPrintRiskAssessmentClick);
  el.riskAssessmentBackdrop.addEventListener('click', (e) => { if (e.target === el.riskAssessmentBackdrop) closeRiskAssessment(); });
  el.raAddHazardRow.addEventListener('click', () => buildCallSheetFieldRow(el.raHazardRows, raHazardFields(), {}));
  el.raLoadTemplateBtn.addEventListener('click', onLoadRaTemplateClick);
  el.raSaveTemplateBtn.addEventListener('click', onSaveRaTemplateClick);
  el.raDeleteTemplateBtn.addEventListener('click', onDeleteRaTemplateClick);

  function waitForGoogleIdentity(cb) {
    if (window.google && window.google.accounts && window.google.accounts.id) {
      cb();
    } else {
      setTimeout(() => waitForGoogleIdentity(cb), 50);
    }
  }

  function initSignIn() {
    waitForGoogleIdentity(() => {
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: onCredentialResponse,
      });
      google.accounts.id.renderButton(el.googleSignInBtn, { theme: 'outline', size: 'large' });
    });
  }

  async function onCredentialResponse(response) {
    el.authError.classList.add('hidden');
    try {
      const user = await apiPost('api/auth_login.php', { id_token: response.credential });
      await showApp(user);
    } catch (err) {
      el.authError.textContent = err.message;
      el.authError.classList.remove('hidden');
    }
  }

  async function enterStandaloneMode(id, type) {
    state.standaloneDocType = type;
    document.body.classList.add('standalone-mode');
    const placeholder = { id, title: 'Loading…', start_datetime: '', end_datetime: '' };
    if (type === 'call_sheet') {
      await openCallSheet(placeholder);
    } else {
      await openRiskAssessment(placeholder);
    }
  }

  async function showApp(user) {
    el.authGate.classList.add('hidden');
    el.appRoot.classList.remove('hidden');
    el.currentUserLabel.textContent = user.name || user.email;

    const params = new URLSearchParams(location.search);
    const standaloneId = Number(params.get('standalone_doc'));
    const standaloneType = params.get('type');
    if (standaloneId && (standaloneType === 'call_sheet' || standaloneType === 'risk_assessment')) {
      await enterStandaloneMode(standaloneId, standaloneType);
      return;
    }

    await loadPeople();
    await loadPersonColors();
    await loadClients();
    await loadBlockedDays();
    await loadUnavailability();
    await loadRecurringUnavailability();
    await loadWeek();
  }

  function showAuthGate() {
    el.appRoot.classList.add('hidden');
    el.authGate.classList.remove('hidden');
    initSignIn();
  }

  el.signOutBtn.addEventListener('click', async () => {
    await apiPost('api/auth_logout.php');
    showAuthGate();
  });

  (async function init() {
    // Table headings stick just under the (sticky) top bar, whatever its height.
    const topbar = document.querySelector('.topbar');
    if (topbar && window.ResizeObserver) {
      new ResizeObserver(() => document.documentElement.style.setProperty('--topbar-h', `${topbar.offsetHeight}px`)).observe(topbar);
    }
    try {
      const user = await apiGet('api/auth_me.php');
      // Only Matt, Kate, Louis and Greg change bookings; everyone else views.
      if (user && user.can_edit === false) document.body.classList.add('view-only');
      // Opened inside the Ducknest: its header and Home button are around us.
      if (new URLSearchParams(location.search).get('embed') === '1') document.body.classList.add('embedded');
      await showApp(user);
    } catch (err) {
      showAuthGate();
    }
  })();
})();
