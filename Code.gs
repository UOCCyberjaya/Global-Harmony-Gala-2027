/**
 * GLOBAL HARMONY GALA – ONE-FILE QR REGISTRATION
 * University of Cyberjaya Annual Dinner
 *
 * Event: Friday, 29 January 2027, Mövenpick Hotel & Convention Centre KLIA.
 * Guests scan the poster QR code, enter name, staff ID, phone number, organisation and department,
 * and get a random lucky draw number. No guest list, no sign-in.
 *
 * ONE REGISTRATION PER PERSON
 *  - A staff ID can be registered only once.
 *  - A name can be registered only once (capital letters, spaces and punctuation are ignored).
 *  - A phone number can be registered only once (012-345 6789 and +60123456789 count as the same).
 *  - Each phone can register only one person. Only the registration desk (?page=kiosk,
 *    protected by the staff PIN) can register several people on one device.
 *
 * WEBSITE VERSION: the file index.html (hosted on the UoC website or GitHub Pages) uses this
 * script through doPost below. Keep this script deployed as a web app with access "Anyone".
 *
 * TO UPDATE AN EXISTING DEPLOYMENT (keeps the same link and QR code):
 *  1. In the Apps Script editor, select everything (Ctrl+A), paste this whole file, Save (Ctrl+S).
 *  2. Refresh the page, choose the function "setup" and click Run.
 *  3. Deploy > Manage deployments > pencil (Edit) > Version: New version > Deploy.
 *     Do NOT use "New deployment", which creates a different link.
 *
 * THIS COPY (2026-12-03, from the GitHub repo Global-Harmony-Gala-2027/Code.gs) includes all three patches:
 *  - WORK EMAIL: with the Settings row "Staff ID required" = NO, staff register with their work email instead of a
 *    Staff ID (PATCH-work-email-Code.gs.md).
 *  - SPEED: the spreadsheet, Settings and Staff List are read once per request, and the two public calls
 *    (apiConfig, apiVoteConfig) are cached for 15 seconds (SPEED-PATCH-Code.gs.md).
 *  - HD PHOTOS: the HD copy of a staff photo is stored in extra cells of the Staff Photos sheet and shown on the
 *    big screen (PATCH-hd-photo-Code.gs.md).
 *
 * LUCKY DRAW (same system, no copy-paste needed)
 *  - <link>?page=draw (staff PIN) draws only from registered numbers.
 *  - Drawn numbers are removed automatically and can never be drawn again.
 *  - A winner is called up to 3 times. After the 3rd call with no one collecting,
 *    "No-show" removes the number and draws again for the same prize.
 *  - Prizes and quantities: the "Prizes" tab. Results: the "Lucky Draw" tab.
 *
 * PAGES
 *   <link>                  registration form (what the poster QR opens)
 *   <link>?page=kiosk       registration desk (staff PIN); registers several people on one device
 *   <link>?page=dashboard   live count by department (staff PIN, default 2468)
 *   <link>?page=draw        lucky draw for the big screen (staff PIN)
 *   <link>?page=poster      printable poster
 *
 * SETTINGS live in the "Settings" tab of the Google Sheet:
 *   Registration open (YES/NO), Staff PIN, Departments (optional drop-down list),
 *   Staff ID required (YES/NO).
 * After a rehearsal, run the function "clearAllRegistrations" from this editor.
 */

const SHEET = 'Registrations';
const SETTINGS = 'Settings';
const HEADERS = ['Lucky No', 'Name', 'Staff ID', 'Department', 'Registered At', 'Device', 'Phone', 'Organisation', 'Email', 'Table', 'Gender', 'Meal'];
const C = { NO: 0, NAME: 1, SID: 2, DEPT: 3, AT: 4, DEV: 5, PHONE: 6, ORG: 7, EMAIL: 8, TABLE: 9, GENDER: 10, MEAL: 11 };   /* MEAL: "Vegetarian" or empty (2026-12-16) */
const ORGS = ['Cyberjaya Education Group', 'University of Cyberjaya', 'Cyberjaya College Central', 'SMR HR Group'];
const DEFAULT_DEPARTMENTS = [
  'Centre for Academic Development a.k.a. Academic Management and Development', 'Admission and Records', 'Academic Administration Department',
  'Centre for Collaborative Partnerships', 'Centre for Foundation, Language & General Studies', 'Centre for Graduate Studies', 'Centre of Postgraduate Studies',
  'Centre of Quality Assurance', 'Centre of Research and Development', 'Centre for Learning & Teaching', 'Chancellery', 'Continuing Education and Training',
  'Cyberjaya College Central', 'Examinations', 'Facilities and Logistics Management', 'Faculty of Business & Technology', 'Faculty of Creative Arts and Design',
  'Faculty of Medicine', 'Faculty of Pharmacy', 'Faculty of Psychology and Social Sciences', 'Faculty of Safety & Health', 'Faculty of Health',
  'Group Corporate and Marketing Communications', 'Group Directorate', 'Group Finance', 'Group Governance', 'Group Human Resources',
  'Group Information Technology', 'Group Procurement', 'Group Property Development Department', 'Group Regional Recruitment',
  'Industry Engagement & Graduate Employability Department (pka GED, IIED)', 'Internal Audit and Risk Management',
  'International Student Recruitment Department', 'International Student Visa Department', 'Laboratory', 'Library and Knowledge Management',
  'Malaysian Student Recruitment Department', 'Oxbridge Language Centre', 'Quality Management and Enhancement Centre (QUAMEC)', 'Registry',
  'Regulatory and Governance Department', 'Research Management Department', 'School of Biomedical Engineering',
  'Student Experience and Support Department (SESD)', 'Tabung Amanah Zakat UOC'
];
const PRIZES = 'Prizes';
const WINNERS = 'Lucky Draw';
const NOMINEES = 'Nominees';
const VOTES = 'Votes';
const STAFFLIST = 'Staff List';
const VIPS = 'VIP Guests';
const PHOTOS = 'Award Photos';
const LSA = 'Long Service';
const STAFF_PH = 'Staff Photos';
const SP_HEAD = ['Staff ID', 'Name', 'Photo', 'Thumb', 'Updated At'];
const LSA_HEAD = ['Order', 'Staff ID', 'Name', 'Department', 'Organisation', 'Years', 'Note', 'Photo', 'Updated At', 'Music'];
const PH_HEAD = ['Nominee ID', 'Name', 'Photo', 'Updated At', 'Thumb'];
const VIP_HEAD = ['Name', 'Title / Organisation', 'Table', 'Notes', 'Added At'];
const SL_HEAD = ['Staff ID', 'Name', 'Organisation', 'Department', 'Phone', 'Email'];
const N_HEAD = ['ID', 'Category', 'Name', 'Staff ID', 'Department', 'Organisation'];
const V_HEAD = ['Voted At', 'Voter Staff ID', 'Voter Name', 'Category', 'Nominee ID', 'Nominee Name', 'Device'];
const CATS = ['QUEEN', 'KING'];
const W_HEAD = ['ID', 'Drawn At', 'Prize', 'Lucky No', 'Name', 'Staff ID', 'Department', 'Calls', 'Status', 'Phone', 'Organisation'];
const W = { ID: 0, AT: 1, PRIZE: 2, NO: 3, NAME: 4, SID: 5, DEPT: 6, CALLS: 7, STATUS: 8, PHONE: 9, ORG: 10 };
const PRIZE_DEFAULTS = [['Prize', 'Quantity', 'Level'], ['Consolation prize', 5, ''], ['Third prize', 3, ''], ['Second prize', 2, ''], ['First prize', 1, ''], ['Grand prize', 1, '']];
/** Level decides how big the draw music and effects are: NORMAL, BIG or GRAND. Empty = automatic (last prize GRAND, the two before it BIG). */
function level_(v) { const t = String(v || '').trim().toUpperCase(); return ['NORMAL', 'BIG', 'GRAND'].indexOf(t) >= 0 ? t : ''; }
const DEFAULTS = [
  ['Setting', 'Value', 'Notes'],
  ['Registration open', 'YES', 'Set to NO to close registration.'],
  ['Staff PIN', '2468', 'PIN for the dashboard and registration desk pages. Change this.'],
  ['Departments', '', 'Optional. Leave empty to use the built-in UoC department list. To use your own list, put one department per line (Alt+Enter) or separate them with ;'],
  ['Staff ID required', 'YES', 'YES makes Staff ID compulsory. NO lets guests without a staff ID register.'],
  ['Phone number required', 'YES', 'YES makes the phone number compulsory. NO makes it optional.'],
  ['Lucky number from', '1', 'Lowest lucky number. Can also be changed on the lucky draw page (Settings).'],
  ['Lucky number to', '1000', 'Highest lucky number. Can also be changed on the lucky draw page (Settings).'],
  ['Draw duration (seconds)', '8', 'How long the numbers spin before the winner shows: 5, 8 or 10.'],
  ['Winner music (YouTube)', '', 'Optional. MP3 file name next to index.html (sound only, e.g. winner.mp3) or a YouTube link, played while a winner walks up to collect. Empty = built-in victory music.'],
  ['Intro music (YouTube)', '', 'Optional. MP3 file name (sound only, e.g. intro.mp3) or a YouTube link, played during the "Are you ready?" intro; it stops at the 3-2-1 countdown. Empty = built-in intro sound.'],
  ['Staff email required', 'YES', 'YES = staff must enter their official email to register (guests do not).'],
  ['Staff email domains', 'cyberjaya.edu.my, *.cyberjaya.edu.my, smrhrgroup.com, *.smrhrgroup.com', 'Email domains allowed for staff. *.cyberjaya.edu.my allows kk.cyberjaya.edu.my, kh.cyberjaya.edu.my and so on.'],
  ['Blocked email domains', 'st.cyberjaya.edu.my', 'Email domains that can never register as staff (for example student emails).'],
  ['Allowed staff ID prefixes', '', 'Optional. For example: UOC, MG, SMR (add KU, KK later if needed). Only staff IDs starting with these can register. Empty = any staff ID.'],
  ['Voting open', 'NO', 'YES opens Best Dressed (King & Queen) voting. Can also be changed on the awards page.'],
  ['Voter check', 'STAFF ID (SAME PHONE)', 'Who can vote: STAFF ID (SAME PHONE) (staff ID only on the phone used to register; other phones also need the last 4 phone digits), STAFF ID + PHONE (staff ID and last 4 phone digits), STAFF ID (staff ID only) or OPEN (anyone with the QR, one vote per phone).'],
  ['Finalists on stage', 3, 'How many top nominees (by votes) are called to the stage before the winner is revealed. 0 = all nominees.'],
  ['Queen award name', 'Queen of the Night', 'Title for the Best Dressed (female) award.'],
  ['King award name', 'King of the Night', 'Title for the Best Dressed (male) award.'],
  ['Finalists music', '', 'Optional. MP3 file name (e.g. runway.mp3) or YouTube link played while the top finalists walk up to the stage. Empty = built-in catwalk music.'],
  ['Awards music', '', 'Optional. MP3 file name (e.g. awards.mp3) or YouTube link played while the King or Queen walks up.'],
  ['Intro video', '', 'Optional. Link or file name of an MP4 to play before the lucky draw (for example intro.mp4 next to index.html). Empty = built-in animated intro.'],
  ['Draw from', 'REGISTERED', 'REGISTERED draws only numbers people registered with. RANGE draws any number in the range.'],
  ['Long service award title', 'Long Service Award', 'Title shown on the Long Service Award screen.'],
  ['Long service music', '', 'Optional. MP3 file name (e.g. longservice.mp3) or YouTube link played during the Long Service Award. Empty = longservice.mp3 if it is on GitHub.'],
  ['Third prize music', '', 'Optional. MP3 file name (e.g. third.mp3) or YouTube link played when the Third prize winner is called. Empty = third.mp3 if it is on GitHub, else Winner music.'],
  ['Second prize music', '', 'Optional. MP3 file name (e.g. second.mp3) or YouTube link for the Second prize winner. Empty = Third prize music / second.mp3, else Winner music.'],
  ['First prize music', '', 'Optional. MP3 file name (e.g. first.mp3) or YouTube link for the First prize winner. Empty = first.mp3 if it is on GitHub, else Winner music.'],
  ['Grand prize music', '', 'Optional. MP3 file name (e.g. grand.mp3) or YouTube link for the Grand prize winner. Empty = grand.mp3 if it is on GitHub, else Awards music.'],
  ['Seats per table', 10, 'How many people sit at one table. Staff of the same department are seated together.'],
  ['Number of tables', 40, 'How many tables there are. 0 = not decided yet (tables are added as needed).'],
  ['Department tables', '', 'Optional. Tables kept for a department, set from the dashboard (Tables tab).'],
  ['Reserved tables', '', 'VIP tables, e.g. 1, 2, 3. Staff are not seated here; VIP guests (the "VIP Guests" tab) are.'],
  ['Show table number', 'YES', 'YES shows the table number to staff after they register.']
];

/** Run once (and again after updating this file). Prepares the sheet. */
function setup() {
  const ss = ss_();
  Logger.log('Your registration sheet: ' + ss.getUrl());
  Logger.log('Sheet is ready. If you updated the code: Deploy > Manage deployments > Edit > New version.');
}

/**
 * FOR A DEMO / TEST COPY ONLY: run from the editor to fill the sheet with 40 sample guests
 * and sample prizes, and show a "DEMO" label on every page. Do not run this on the live sheet.
 */
function loadDemoData() {
  const ss = ss_();
  const r = ss.getSheetByName(SHEET);
  if (r.getLastRow() > 1) r.getRange(2, 1, r.getLastRow() - 1, HEADERS.length).clearContent();
  const wn = ss.getSheetByName(WINNERS);
  if (wn.getLastRow() > 1) wn.getRange(2, 1, wn.getLastRow() - 1, W_HEAD.length).clearContent();
  const names = ['Aisyah Rahman', 'Daniel Okafor', 'Mei Ling Tan', 'Arjun Nair', 'Sofia Martinez', 'Hafiz Iskandar', 'Chen Wei', 'Priya Raman',
    'Omar Al-Farsi', 'Nurul Huda', 'Kenji Sato', 'Fatima Zahra', 'Lucas Silva', 'Siti Aminah', 'Ravi Kumar', 'Grace Mensah', 'Amir Hakimi',
    'Lim Jia Hui', 'Elena Petrova', 'Muhammad Faris', 'Anjali Menon', 'Yusuf Demir', 'Hannah Schmidt', 'Wong Kar Seng', 'Zainab Bello',
    'Farid Hassan', 'Nadia Karimova', 'Thomas Nguyen', 'Kavitha Suresh', 'Ibrahim Musa', 'Chloe Dubois', 'Aiman Zulkifli', 'Park Ji-woo',
    'Leila Moradi', 'Rizal Hamdan', 'Ama Owusu', 'Ng Siew Lan', 'Mateo Rossi', 'Dewi Lestari', 'Sanjay Pillai'];
  const rg = range_(settings_()), used = new Set(), now = Date.now();
  const rows = names.map((n, i) => {
    let k; do { k = rg.from + Math.floor(Math.random() * (rg.to - rg.from + 1)); } while (used.has(k)); used.add(k);
    return [k, n, 'DEMO' + (1001 + i), DEFAULT_DEPARTMENTS[(i * 7) % DEFAULT_DEPARTMENTS.length], new Date(now - (names.length - i) * 4 * 60000),
      'demo-' + i, '01' + String(20000000 + i * 1371), ORGS[i % ORGS.length], ''];
  });
  r.getRange(2, 1, rows.length, rows[0].length).setNumberFormats(rows.map(() => ['0', '@', '@', '@', 'dd/mm/yyyy h:mm am/pm', '@', '@', '@', '@'])).setValues(rows);
  const pz = ss.getSheetByName(PRIZES);
  if (pz.getLastRow() > 1) pz.getRange(2, 1, pz.getLastRow() - 1, 2).clearContent();
  const prizes = [['Consolation prize: RM50 voucher', 10], ['Third prize: Smart watch', 3], ['Second prize: Tablet', 2], ['First prize: Smartphone', 1], ['Grand prize: Holiday package', 1]];
  pz.getRange(2, 1, prizes.length, 2).setValues(prizes);
  setSetting_('Demo label', 'YES');
  SpreadsheetApp.flush();
  Logger.log('Demo data loaded: ' + rows.length + ' sample guests and ' + prizes.length + ' prizes. Pages now show a DEMO label.');
}

/** Run from the editor after a rehearsal to remove every registration. */
function clearAllRegistrations() {
  const r = ss_().getSheetByName(SHEET);
  if (r.getLastRow() > 1) r.getRange(2, 1, r.getLastRow() - 1, HEADERS.length).clearContent();
  Logger.log('All registrations cleared.');
}

/* ===== SPEED: read the spreadsheet once per request (see SPEED-PATCH-Code.gs.md) =====
   Apps Script runs every web request in a fresh execution, so these live for one request only. */
let SS_MEMO = null, SETTINGS_MEMO = null, STAFFLIST_MEMO = null;
function memoClear_() { SETTINGS_MEMO = null; STAFFLIST_MEMO = null; }
function ss_() { if (!SS_MEMO) SS_MEMO = ssBuild_(); return SS_MEMO; }
function settings_() { if (!SETTINGS_MEMO) SETTINGS_MEMO = settingsBuild_(); return Object.assign({}, SETTINGS_MEMO); }
function staffList_() { if (!STAFFLIST_MEMO) STAFFLIST_MEMO = staffListBuild_(); return STAFFLIST_MEMO; }
/* the two public calls every phone makes are cached for 15 seconds; a saved setting or staff list drops the cache at once */
function cached_(key, seconds, build) {
  const c = CacheService.getScriptCache();
  try { const hit = c.get(key); if (hit) return JSON.parse(hit); } catch (e) {}
  const v = build();
  try { c.put(key, JSON.stringify(v), seconds); } catch (e) {}
  return v;
}
function cacheDrop_() { try { CacheService.getScriptCache().removeAll(['apiConfig', 'apiVoteConfig', 'settings', 'votePool', 'staffList', 'seatsList', 'voteListBase']); } catch (e) {} }
/* build 206: like cached_, for a value larger than the cache's 100 KB limit (the voting list with nominee photos):
   kept in 60 000-character pieces; the key itself holds the number of pieces, so dropping the key drops the value */
function bigCached_(key, seconds, build) {
  const c = CacheService.getScriptCache();
  try { const n = parseInt(c.get(key), 10);
    if (n > 0) { const keys = []; for (let i = 0; i < n; i++) keys.push(key + '_' + i);
      const got = c.getAll(keys); if (keys.every(k => got[k] != null)) return JSON.parse(keys.map(k => got[k]).join('')); } } catch (e) {}
  const v = build();
  try { const str = JSON.stringify(v), parts = {}; let n = 0;
    for (let i = 0; i < str.length; i += 60000) parts[key + '_' + (n++)] = str.slice(i, i + 60000);
    if (n > 0 && n <= 40) { c.putAll(parts, seconds); c.put(key, String(n), seconds); } } catch (e) {}
  return v;
}

function ssBuild_() {
  const props = PropertiesService.getScriptProperties();
  let ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) { /* standalone script */ }
  if (!ss) {
    const id = props.getProperty('SHEET_ID');
    if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { /* deleted: make a new one */ } }
  }
  if (!ss) ss = SpreadsheetApp.create('Global Harmony Gala Registrations');
  /* LOAD (build 178): the checks below cost ~25 Google Sheets calls. They ran on EVERY request, so 500 phones at once hit
     Google's "Too many simultaneous invocations: Spreadsheets". Once they pass, skip them for 10 minutes. */
  let ready = null; try { ready = CacheService.getScriptCache(); if (ready.get('ssReady') === '1' && ss.getSheetByName(SHEET)) return ss; } catch (e) {}
  let r = ss.getSheetByName(SHEET);
  if (!r) {
    const first = ss.getSheets()[0];
    r = (ss.getSheets().length === 1 && first.getLastRow() === 0) ? first.setName(SHEET) : ss.insertSheet(SHEET, 0);
    r.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    r.setFrozenRows(1);
  } else {
    // Upgrade from earlier versions: add Staff ID after Name, and Device at the end.
    if (String(r.getRange(1, 3).getValue()).trim() !== 'Staff ID') {
      r.insertColumnAfter(2);
      r.getRange(1, 3).setValue('Staff ID').setFontWeight('bold');
    }
    if (String(r.getRange(1, 6).getValue()).trim() !== 'Device') {
      r.getRange(1, 6).setValue('Device').setFontWeight('bold');
    }
    if (String(r.getRange(1, 7).getValue()).trim() !== 'Phone') {
      r.getRange(1, 7).setValue('Phone').setFontWeight('bold');
    }
    if (String(r.getRange(1, 8).getValue()).trim() !== 'Organisation') {
      r.getRange(1, 8).setValue('Organisation').setFontWeight('bold');
    }
    if (String(r.getRange(1, 9).getValue()).trim() !== 'Email') {
      r.getRange(1, 9).setValue('Email').setFontWeight('bold');
    }
    if (String(r.getRange(1, 10).getValue()).trim() !== 'Table') {
      r.getRange(1, 10).setValue('Table').setFontWeight('bold');
    }
    if (String(r.getRange(1, 11).getValue()).trim() !== 'Gender') {
      r.getRange(1, 11).setValue('Gender').setFontWeight('bold');
    }
    if (String(r.getRange(1, 12).getValue()).trim() !== 'Meal') {
      r.getRange(1, 12).setValue('Meal').setFontWeight('bold');
    }
  }
  if (!ss.getSheetByName(PRIZES)) {
    const pz = ss.insertSheet(PRIZES);
    pz.getRange(1, 1, PRIZE_DEFAULTS.length, 3).setValues(PRIZE_DEFAULTS);
    pz.getRange('1:1').setFontWeight('bold');
    pz.setFrozenRows(1);
  } else {
    const pz = ss.getSheetByName(PRIZES);
    if (String(pz.getRange(1, 3).getValue()).trim() !== 'Level') pz.getRange(1, 3).setValue('Level').setFontWeight('bold');
  }
  if (!ss.getSheetByName(STAFFLIST)) {
    const sl = ss.insertSheet(STAFFLIST);
    sl.getRange(1, 1, 1, SL_HEAD.length).setValues([SL_HEAD]).setFontWeight('bold'); sl.setFrozenRows(1);
    sl.getRange(1, 7, 1, 1).setValues([['Paste the staff list from HR here (at least Staff ID and Name). When this list has names: staff must register with a Staff ID on the list, and anyone on the list cannot register as a guest.']]);
  }
  if (!ss.getSheetByName(NOMINEES)) {
    const ns = ss.insertSheet(NOMINEES);
    ns.getRange(1, 1, 1, N_HEAD.length).setValues([N_HEAD]).setFontWeight('bold'); ns.setFrozenRows(1);
  }
  if (!ss.getSheetByName(STAFF_PH)) {
    const sp = ss.insertSheet(STAFF_PH);
    sp.getRange(1, 1, 1, SP_HEAD.length).setValues([SP_HEAD]).setFontWeight('bold'); sp.setFrozenRows(1);
  }
  if (!ss.getSheetByName(LSA)) {
    const ls = ss.insertSheet(LSA);
    ls.getRange(1, 1, 1, LSA_HEAD.length).setValues([LSA_HEAD]).setFontWeight('bold'); ls.setFrozenRows(1);
  }
  if (!ss.getSheetByName(PHOTOS)) {
    const ph = ss.insertSheet(PHOTOS);
    ph.getRange(1, 1, 1, PH_HEAD.length).setValues([PH_HEAD]).setFontWeight('bold'); ph.setFrozenRows(1);
  }
  if (!ss.getSheetByName(VIPS)) {
    const vp = ss.insertSheet(VIPS);
    vp.getRange(1, 1, 1, VIP_HEAD.length).setValues([VIP_HEAD]).setFontWeight('bold'); vp.setFrozenRows(1);
  }
  if (!ss.getSheetByName(VOTES)) {
    const vs = ss.insertSheet(VOTES);
    vs.getRange(1, 1, 1, V_HEAD.length).setValues([V_HEAD]).setFontWeight('bold'); vs.setFrozenRows(1);
  }
  if (!ss.getSheetByName(WINNERS)) {
    const wn = ss.insertSheet(WINNERS);
    wn.getRange(1, 1, 1, W_HEAD.length).setValues([W_HEAD]).setFontWeight('bold');
    wn.setFrozenRows(1);
  } else {
    const wn = ss.getSheetByName(WINNERS);
    if (String(wn.getRange(1, W.PHONE + 1).getValue()).trim() !== 'Phone') wn.getRange(1, W.PHONE + 1).setValue('Phone').setFontWeight('bold');
    if (String(wn.getRange(1, W.ORG + 1).getValue()).trim() !== 'Organisation') wn.getRange(1, W.ORG + 1).setValue('Organisation').setFontWeight('bold');
  }
  let s = ss.getSheetByName(SETTINGS);
  if (!s) {
    s = ss.insertSheet(SETTINGS);
    s.getRange(1, 1, DEFAULTS.length, 3).setValues(DEFAULTS);
    s.getRange('1:1').setFontWeight('bold');
    s.setFrozenRows(1);
    s.autoResizeColumns(1, 3);
  } else {
    const have = new Set(s.getDataRange().getValues().map(x => String(x[0]).trim()));
    DEFAULTS.slice(1).forEach(x => { if (!have.has(x[0])) s.appendRow(x); });
  }
  if (props.getProperty('SHEET_ID') !== ss.getId()) props.setProperty('SHEET_ID', ss.getId());
  try { if (ready) ready.put('ssReady', '1', 600); } catch (e) {}
  return ss;
}

/* LOAD (build 178): the Settings sheet is kept in the script cache for 20 s (dropped at once by setSetting_ / cacheDrop_),
   so a rush of phones doesn't read it on every request. Not cached when a value is a date (JSON would turn it into text). */
function settingsBuild_() {
  let c = null; try { c = CacheService.getScriptCache(); const hit = c.get('settings'); if (hit) return JSON.parse(hit); } catch (e) {}
  const out = {};
  const s = ss_().getSheetByName(SETTINGS);
  if (s) s.getDataRange().getValues().slice(1).forEach(x => { if (x[0]) out[String(x[0]).trim()] = x[1]; });
  try { if (c && !Object.keys(out).some(k => out[k] instanceof Date)) c.put('settings', JSON.stringify(out), 20); } catch (e) {}
  return out;
}
function yes_(v, dflt) { const t = String(v == null || v === '' ? dflt : v).trim(); return /^(y|yes|ya|true)$/i.test(t); }
function isOpen_(s) { return !/^(n|no|tidak|false)$/i.test(String(s['Registration open'] || 'YES').trim()); }
function clean_(v) { return String(v == null ? '' : v).trim().replace(/\s+/g, ' ').slice(0, 120); }
/* SECURITY (2026-12-21): a name or department typed by a guest never starts with = + - @, so Google Sheets can't treat it as a formula */
function safeText_(v) { return clean_(v).replace(/^[=+\-@\s]+/, ''); }
function norm_(v) { return clean_(v).toLowerCase(); }
/** "ALIF  SYAZWAN", "Alif Syazwan" and "alif syazwan." all count as the same name. */
/* official staff email: domain must match an allowed pattern and not a blocked one */
function domList_(v) { return String(v || '').toLowerCase().split(/[\s,;]+/).map(x => x.replace(/^@/, '')).filter(Boolean); }
function domMatch_(dom, pat) { return pat.indexOf('*.') === 0 ? (dom.length > pat.length - 2 && dom.slice(-(pat.length - 1)) === pat.slice(1)) : dom === pat; }
function blockedDom_(dom, list) { return list.some(b => dom === b || dom.slice(-(b.length + 1)) === '.' + b); }
function emailCheck_(email, s) {
  const e = String(email || '').trim().toLowerCase();
  if (!e) return yes_(s['Staff email required'], 'YES') ? 'Please enter your staff email.' : '';
  if (!/^[^\s@]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(e)) return 'Please check your email address.';
  const dom = e.split('@')[1], allow = domList_(s['Staff email domains']), block = domList_(s['Blocked email domains']);
  if (blockedDom_(dom, block)) return 'This email can’t be used to register as staff. Please use your official staff email.';
  if (allow.length && !allow.some(p => domMatch_(dom, p))) return 'Please use your official staff email (' + allow.filter(p => p.indexOf('*.') !== 0).map(p => '@' + p).join(' or ') + ').';
  return '';
}
function prefixes_(s) { const v = String(s['Allowed staff ID prefixes'] || '').toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean); return v.length ? v : ['UOC', 'MG', 'SMR']; }
/** Organisation from the staff ID: UOC = University of Cyberjaya, MG = Cyberjaya Education Group, SMR = SMR HR Group. */
function orgFromSid_(sid, want) { const t = String(sid || '').toUpperCase(); return /^UOC/.test(t) ? (want === 'Cyberjaya College Central' ? 'Cyberjaya College Central' : 'University of Cyberjaya') : /^MG/.test(t) ? 'Cyberjaya Education Group' : /^SMR/.test(t) ? 'SMR HR Group' : /^CCC/.test(t) ? 'Cyberjaya College Central' : ''; }
/** The staff list from HR (optional). Empty list = no checks. */
/* SPEED (build 198): every phone that registers checks the staff list. It is kept in the script cache for 60 s (dropped at
   once when the list is saved on the dashboard), so a registration no longer reads the whole Staff List sheet. */
function staffListBuild_() {
  let c = null;
  try { c = CacheService.getScriptCache(); const hit = c.get('staffList'); if (hit) { const j = JSON.parse(hit);
    return { ids: new Set(j.ids), names: new Set(j.nameList), phones: new Set(j.phones), emails: new Set(j.emails), nameList: j.nameList, size: j.size }; } } catch (e) {}
  const out = staffListRead_();
  try { if (c) c.put('staffList', JSON.stringify({ ids: Array.from(out.ids), phones: Array.from(out.phones), emails: Array.from(out.emails), nameList: out.nameList, size: out.size }), 60); } catch (e) {}   /* over 100 KB: simply not cached */
  return out;
}
function staffListRead_() {
  const sh = ss_().getSheetByName(STAFFLIST);
  const out = { ids: new Set(), names: new Set(), phones: new Set(), emails: new Set(), nameList: [], size: 0 };
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, SL_HEAD.length).getValues().forEach(r => {
    const id = idKey_(r[0]), nm = nameKey_(r[1]), ph = phoneKey_(r[4]), em = String(r[5] || '').trim().toLowerCase();
    if (!id && !nm && !em) return;
    out.size++; if (id) out.ids.add(id); if (nm){ out.names.add(nm); out.nameList.push(nm); } if (ph) out.phones.add(ph); if (em) out.emails.add(em);
  });
  return out;
}
/* build 307 (break-ui): letters of every script count (Chinese, Tamil, Arabic...); before, a name written only in those
   scripts became an empty key, so the ticket was not found again and two such names could match each other.
   Latin names give the same key as before (accents still dropped, punctuation still ignored). */
function nameKey_(v) { return norm_(v).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{M}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim(); }
/** "uoc 1234" and "UOC-1234" count as the same staff ID. */
function idKey_(v) { return String(v == null ? '' : v).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
/** "012-345 6789", "+6012 345 6789" and "60123456789" all become "0123456789". */
function phoneKey_(v) {
  let d = String(v == null ? '' : v).replace(/\D/g, '');
  if (d.indexOf('60') === 0 && d.length >= 11) d = '0' + d.slice(2);
  return d;
}
function rows_(r) { return r.getLastRow() > 1 ? r.getRange(2, 1, r.getLastRow() - 1, HEADERS.length).getValues() : []; }
function staffPin_(s) { return String(s['Staff PIN'] || '').trim(); }

function doGet(e) {
  const p = (e && e.parameter) || {};
  /* Health check for the website version: open <link>?api=ping — it should show {"ok":true,...} */
  if (String(p.api || '') === 'ping') {
    return ContentService.createTextOutput(JSON.stringify({ ok: true, api: 'ready', version: '2026-12-01', voteByLuckyNo: typeof apiVoteList === 'function' })).setMimeType(ContentService.MimeType.JSON);
  }
  const page = String(p.page || '').toLowerCase();
  const s = settings_();
  const boot = JSON.stringify({
    view: ['kiosk', 'dashboard', 'poster', 'draw', 'vote', 'awards', 'vote-poster'].indexOf(page) >= 0 ? page : 'form',
    appUrl: ScriptApp.getService().getUrl(),
    open: isOpen_(s),
    staffIdRequired: yes_(s['Staff ID required'], 'YES'),
    phoneRequired: yes_(s['Phone number required'], 'YES'),
    votingOpen: yes_(s['Voting open'], 'NO'),
    emailRequired: yes_(s['Staff email required'], 'YES'), emailDomains: domList_(s['Staff email domains']), emailBlocked: domList_(s['Blocked email domains']),
    guestOpen: false, showTable: showTable_(s),
    orgs: ORGS,
    demo: yes_(s['Demo label'], 'NO'),
    departments: formDepartments_(s)
  }).replace(/</g, '\\u003c');
  return HtmlService.createHtmlOutput(PAGE_HTML.replace('%%BOOT_JSON%%', () => boot))
    .setTitle('Global Harmony Gala Registration')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* Department name fixes for the RSVP list (dashboard → RSVP Check): Settings row "Department fixes" =
   {map: {"wrong name (lower case)": "right name"}, people: {"n:<name key>": "department"}}. */
function deptFix_(s) {
  let o = {}; try { o = JSON.parse(String(s['Department fixes'] || '{}')) || {}; } catch (e) { o = {}; }
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  return { map: obj(o.map), people: obj(o.people), emails: obj(o.emails), from: isoDay_(o.from), to: isoDay_(o.to) };
}
/* "2026-11-01" or "" : the RSVP date range the dashboard counts (RSVP Check) */
function isoDay_(v) { const t = String(v || '').trim(); return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : ''; }
/** Staff: save the department name fixes (replaces them). */
function apiSaveDeptFix(pin, o) {
  apiCheckPin(pin); o = o || {};
  const keep = { map: {}, people: {}, emails: {}, from: isoDay_(o.from), to: isoDay_(o.to) };
  Object.keys(o.map || {}).slice(0, 300).forEach(k => { const kk = clean_(k).toLowerCase().slice(0, 160), v = clean_(o.map[k]).slice(0, 160); if (kk && v && kk !== v.toLowerCase()) keep.map[kk] = v; });
  Object.keys(o.people || {}).slice(0, 3000).forEach(k => { const kk = String(k || '').slice(0, 160), v = clean_(o.people[k]).slice(0, 160); if (kk && v) keep.people[kk] = v; });
  /* build 199: the right work email for someone whose RSVP email was wrong (key "n:<name key>"), from BrioHR or typed */
  Object.keys(o.emails || {}).slice(0, 3000).forEach(k => { const kk = String(k || '').slice(0, 160), v = String(o.emails[k] || '').trim().toLowerCase().slice(0, 120);
    if (kk && /^[^\s@]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(v)) keep.emails[kk] = v; });
  setSetting_('Department fixes', JSON.stringify(keep));
  return keep;
}
function departments_(s) {
  const own = String(s['Departments'] || '').split(/[;\n]/).map(x => x.trim()).filter(Boolean);
  return own.length ? own : DEFAULT_DEPARTMENTS;
}
/* 2026-12-10: the department fixes made on any dashboard laptop (RSVP Check ✏️) also reach the registration form */
function fixDept_(fx, d) {
  let v = clean_(d);
  for (let i = 0; i < 3 && v; i++) { const n = fx.map[v.toLowerCase()]; if (!n || n === v) break; v = clean_(n); }
  return v;
}
/* the same name key the dashboard uses for one-person fixes ("n:<key>") */
function fixNameKey_(v) { return String(v || '').toLowerCase().replace(/\b(bin|binti|bt|b|a\/l|a\/p|al|ap)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim(); }
/** The registration form's department list: the Settings list with the dashboard's name fixes applied, plus every fixed name. */
function formDepartments_(s) {
  const fx = deptFix_(s), seen = {}, out = [];
  const add = d => { d = clean_(d); const k = d.toLowerCase(); if (d && !seen[k]) { seen[k] = 1; out.push(d); } };
  departments_(s).forEach(d => add(fixDept_(fx, d)));
  Object.keys(fx.map).forEach(k => add(fixDept_(fx, fx.map[k])));
  Object.keys(fx.people).forEach(k => add(fixDept_(fx, fx.people[k])));
  return out.sort((a, b) => a.localeCompare(b));
}
/** The department a person is registered under: their one-person fix first, else the chosen department with the name fixes applied. */
function regDept_(s, name, dept) {
  const fx = deptFix_(s), own = fx.people['n:' + fixNameKey_(name)];
  return clean_(own ? fixDept_(fx, own) : fixDept_(fx, dept));
}

function already_(x) {
  return { status: 'already', luckyNo: x[C.NO], name: String(x[C.NAME]), staffId: String(x[C.SID] || ''), org: String(x[C.ORG] || ''), dept: String(x[C.DEPT]),
    table: showTable_(settings_()) ? (x[C.TABLE] || '') : '', meal: isVeg_(x) ? VEG : '' };
}

/* ------------------------------------------------------------------ */
/* Tables: staff of the same department sit together                   */
/* ------------------------------------------------------------------ */
function tableSettings_(s) {
  const seats = Math.max(1, Math.min(50, parseInt(s['Seats per table'], 10) || 10));
  const count = Math.max(0, Math.min(500, parseInt(s['Number of tables'], 10) || 0));
  /* a cell Google Sheets already turned into a date ("1, 2" → 1 Feb) gives back its day and month */
  const rv = s['Reserved tables'];
  const rText = rv instanceof Date ? [rv.getDate(), rv.getMonth() + 1].join(', ') : String(rv || '');
  const reserved = Array.from(new Set(rText.split(/[^0-9]+/).map(x => parseInt(x, 10)).filter(x => x > 0 && x <= 500 && (!count || x <= count)))).sort((a, b) => a - b);
  /* department → its own tables (e.g. Finance: 5, 6) */
  let map = {}; try { map = JSON.parse(String(s['Department tables'] || '{}')) || {}; } catch (e) { map = {}; }
  const deptMap = {}, mapped = new Set();
  /* build 241: a department table past "Number of tables", or one that is also a VIP table, is ignored */
  const inPlan = x => x > 0 && x <= 500 && (!count || x <= count) && reserved.indexOf(x) < 0;
  Object.keys(map).forEach(d => { const ns = (Array.isArray(map[d]) ? map[d] : String(map[d]).split(/[^0-9]+/)).map(x => parseInt(x, 10)).filter(inPlan);
    if (ns.length) { deptMap[norm_(d)] = ns; ns.forEach(n => mapped.add(n)); } });
  /* build 241: a committee member's own table counts as a committee table, so nobody else is seated there automatically */
  const committee = committee_(s).map(c => (c.table && !inPlan(c.table) ? Object.assign({}, c, { table: '' }) : c));
  const ck = norm_(COMMITTEE_DEPT);
  committee.forEach(c => { if (c.table && !c.dept) { const l = deptMap[ck] || (deptMap[ck] = []); if (l.indexOf(c.table) < 0) l.push(c.table); mapped.add(c.table); } });
  return { seats: seats, count: count, reserved: reserved, deptMap: deptMap, mapped: mapped, raw: map, committee: committee };
}
/* Committee (urusetia): Settings row "Committee" = JSON list of {name, sid}. They sit at the tables of the department
   "Urusetia" in "Department tables" (e.g. Urusetia: 3, 4), whatever their own department is. */
const COMMITTEE_DEPT = 'Urusetia';
/* Table numbers given per person before they register (dashboard → RSVP Check → Table plan).
   Sheet "Assigned Seats": Name | Staff ID / Email | Department | Table. Registration uses this table first. */
const SEATS_SHEET = 'Assigned Seats', SEAT_HEAD = ['Name', 'Staff ID / Email', 'Department', 'Table'];
function seatsSheet_() {
  const ss = ss_(); let sh = ss.getSheetByName(SEATS_SHEET);
  if (!sh) { sh = ss.insertSheet(SEATS_SHEET); sh.getRange(1, 1, 1, SEAT_HEAD.length).setValues([SEAT_HEAD]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
/* SPEED (build 198): read once per 30 s for registrations (dropped at once when the table plan is saved) */
function seatsList_() {
  let c = null;
  try { c = CacheService.getScriptCache(); const hit = c.get('seatsList'); if (hit) return JSON.parse(hit); } catch (e) {}
  const v = seatsRead_();
  try { if (c) c.put('seatsList', JSON.stringify(v), 30); } catch (e) {}
  return v;
}
function seatsRead_() {
  const sh = ss_().getSheetByName(SEATS_SHEET);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, SEAT_HEAD.length).getValues()
    .map(x => ({ name: String(x[0] || '').trim(), id: String(x[1] || '').trim(), dept: String(x[2] || '').trim(), table: parseInt(x[3], 10) > 0 ? parseInt(x[3], 10) : '' }))
    .filter(x => (x.name || x.id) && x.table);
}
/* the table given to this person by hand ('' when none): staff ID / email first, then the name */
function assignedTable_(list, name, sid, email) {
  const ids = [idKey_(sid), idKey_(email)].filter(Boolean), nk = nameKey_(name);
  /* the ID column may hold the work email and the staff ID together ("name@cyberjaya.edu.my UOC123") */
  const byId = ids.length ? list.find(x => x.id && String(x.id).split(/[\s,;]+/).some(t => t && ids.indexOf(idKey_(t)) >= 0)) : null;
  const hit = byId || (nk ? list.find(x => x.name && nameKey_(x.name) === nk) : null);
  return hit ? hit.table : '';
}
function committee_(s) {
  let l = []; try { l = JSON.parse(String(s['Committee'] || '[]')) || []; } catch (e) { l = []; }
  /* {name, sid} = one person; {dept} = everyone in that department */
  return (Array.isArray(l) ? l : []).map(x => ({ name: clean_(x && x.name).slice(0, 120), sid: clean_(x && x.sid).slice(0, 80), dept: clean_(x && x.dept).slice(0, 160),
    table: parseInt(x && x.table, 10) > 0 ? Math.min(500, parseInt(x.table, 10)) : "" })).filter(x => x.name || x.sid || x.dept);
}
/* 2026-12-10: each committee member can have a fixed table (the dashboard splits them evenly, e.g. 8 at table 3, 8 at table 4).
   It comes first when they register, and is kept apart from the per-person table plan so saving that plan never clears it. */
function committeeTable_(t, name, sid, email) {
  const l = ((t && t.committee) || []).filter(c => !c.dept && c.table); if (!l.length) return "";
  const nk = nameKey_(name), ids = [idKey_(sid), idKey_(email)].filter(Boolean);
  const hit = l.find(c => c.sid && ids.indexOf(idKey_(c.sid)) >= 0) || l.find(c => c.name && nameKey_(c.name) === nk);
  return hit ? hit.table : "";
}
function isCommittee_(t, name, sid, email, dept) {
  const l = (t && t.committee) || []; if (!l.length) return false;
  const nk = nameKey_(name), ids = [idKey_(sid), idKey_(email)].filter(Boolean), dk = norm_(dept);
  return l.some(c => (c.dept ? !!dk && norm_(c.dept) === dk : (c.sid && ids.indexOf(idKey_(c.sid)) >= 0) || (c.name && nameKey_(c.name) === nk)));
}
/* the department used for seating: "Urusetia" for committee members when Urusetia tables are set, else their own */
function seatDept_(t, name, sid, email, dept) {
  return t.deptMap && t.deptMap[norm_(COMMITTEE_DEPT)] && isCommittee_(t, name, sid, email, dept) ? COMMITTEE_DEPT : dept;
}
/* VEGETARIAN (user 2026-12-16): staff tick "Vegetarian meal" on the registration form. The vegetarian table(s) are kept as the
   department "Vegetarian" in "Department tables" (like "Urusetia"), so nobody else is seated there automatically. A vegetarian goes to
   a vegetarian table with a free seat before anything else (committee, table plan, department); when none is set yet or they are
   full, they are seated as usual and moved once the table is set (moveVeg_). */
const VEG = 'Vegetarian';
function isVeg_(x) { return /^veg/i.test(String(x[C.MEAL] || '').trim()); }
function vegTables_(t) { return (t.deptMap && t.deptMap[norm_(VEG)]) || []; }
/** a vegetarian table with a free seat, '' when none is set or every one is full */
function vegTable_(rows, t) {
  const vt = vegTables_(t); if (!vt.length) return '';
  const use = {}; rows.forEach(x => { const n = parseInt(x[C.TABLE], 10); if (n > 0) use[n] = (use[n] || 0) + 1; });
  for (let i = 0; i < vt.length; i++) if ((use[vt[i]] || 0) < t.seats) return vt[i];
  return '';
}
/** after the vegetarian tables change: vegetarians not at one move there (while seats last); others at one move to their own seat */
function moveVeg_(t) {
  const vt = vegTables_(t), r = ss_().getSheetByName(SHEET), all = rows_(r), live = all.filter(x => String(x[C.NAME]).trim() !== '');
  let moved = 0;
  const set = (x, i, tb) => { x[C.TABLE] = tb; r.getRange(i + 2, C.TABLE + 1).setNumberFormat('0').setValue(tb); moved++; };
  if (vt.length) {
    const pre = seatsList_();
    all.forEach((x, i) => { if (String(x[C.NAME]).trim() === '' || isVeg_(x) || vt.indexOf(parseInt(x[C.TABLE], 10)) < 0) return;
      if (assignedTable_(pre, x[C.NAME], x[C.SID], x[C.EMAIL]) === parseInt(x[C.TABLE], 10)) return;   /* given this table by hand */
      const others = live.filter(y => y !== x);
      /* build 241: when every other seat is taken they stay where they are instead of losing their table */
      const nt = committeeTable_(t, x[C.NAME], x[C.SID], x[C.EMAIL]) || assignTable_(others, seatDept_(t, x[C.NAME], x[C.SID], x[C.EMAIL], x[C.DEPT]), t);
      if (nt) set(x, i, nt); });
    /* build 241: a vegetarian at a VIP or committee table, or given a table by hand, is not moved */
    const held = new Set(t.reserved.concat((t.deptMap && t.deptMap[norm_(COMMITTEE_DEPT)]) || []));
    all.forEach((x, i) => { if (String(x[C.NAME]).trim() === '' || !isVeg_(x) || vt.indexOf(parseInt(x[C.TABLE], 10)) >= 0) return;
      const at = parseInt(x[C.TABLE], 10);
      if (held.has(at) || committeeTable_(t, x[C.NAME], x[C.SID], x[C.EMAIL]) || (at > 0 && assignedTable_(pre, x[C.NAME], x[C.SID], x[C.EMAIL]) === at)) return;
      const tb = vegTable_(live, t); if (tb) set(x, i, tb); });
  }
  if (moved) SpreadsheetApp.flush();
  return moved;
}
/** Staff: mark someone already registered as vegetarian (or not), by staff ID / email. Moves their table to match. */
function apiSetMeal(pin, staffId, veg) {
  apiCheckPin(pin);
  const lock = lockOrFail_();
  try {
    const t = tableSettings_(settings_()), r = ss_().getSheetByName(SHEET), all = rows_(r), k = idKey_(staffId);
    const i = k ? all.findIndex(x => idKey_(x[C.SID]) === k || idKey_(x[C.EMAIL]) === k) : -1;
    if (i < 0) throw new Error('No registration found for ' + staffId + '. They must register first.');
    const x = all[i], live = all.filter((y, j) => j !== i && String(y[C.NAME]).trim() !== ''), vt = vegTables_(t), at = parseInt(x[C.TABLE], 10);
    r.getRange(i + 2, C.MEAL + 1).setNumberFormat('@').setValue(veg ? VEG : '');
    let tb = at > 0 ? at : '';
    if (veg && vt.indexOf(at) < 0) tb = vegTable_(live, t) || tb;
    if (!veg && vt.indexOf(at) >= 0) tb = committeeTable_(t, x[C.NAME], x[C.SID], x[C.EMAIL]) || assignedTable_(seatsList_(), x[C.NAME], x[C.SID], x[C.EMAIL]) || assignTable_(live, seatDept_(t, x[C.NAME], x[C.SID], x[C.EMAIL], x[C.DEPT]), t);
    if (tb !== (at > 0 ? at : '')) r.getRange(i + 2, C.TABLE + 1).setNumberFormat('0').setValue(tb);
    SpreadsheetApp.flush(); cacheDrop_();
    return { name: String(x[C.NAME]), meal: veg ? VEG : '', table: tb, full: !!veg && !!vt.length && vt.indexOf(tb) < 0 };
  } finally { lock.releaseLock(); }
}
function gender_(v) { const t = String(v || '').trim().toLowerCase(); return /^(m|male|lelaki|l)$/.test(t) ? 'Male' : /^(f|female|perempuan|p)$/.test(t) ? 'Female' : ''; }
function showTable_(s) { return yes_(s['Show table number'], 'YES'); }
/** Next table for someone from this department: a table their department already uses with a free seat,
 *  else the next empty table, else (all tables in use) any table with a free seat. '' when every seat is taken. */
function assignTable_(rows, dept, t, mode) {
  const use = {}, deptAt = {};
  rows.forEach(x => { const n = parseInt(x[C.TABLE], 10); if (n > 0) { use[n] = (use[n] || 0) + 1; (deptAt[n] = deptAt[n] || {})[norm_(x[C.DEPT])] = true; } });
  const skip = new Set(t.reserved), dk = norm_(dept), own = (t.deptMap && t.deptMap[dk]) || [];
  /* 1) the department's own tables first */
  for (let i = 0; i < own.length; i++) if (!skip.has(own[i]) && (use[own[i]] || 0) < t.seats) return own[i];
  /* tables kept for other departments are skipped by the automatic seating */
  (t.mapped || new Set()).forEach(n => { if (own.indexOf(n) < 0) skip.add(n); });
  const max = t.count || (Math.max.apply(null, [0].concat(Object.keys(use).map(Number), t.reserved, Array.from(t.mapped || []))) + 1);
  const ok = n => !skip.has(n) && (use[n] || 0) < t.seats;
  for (let n = 1; n <= max; n++) if (ok(n) && use[n] && deptAt[n][dk]) return n;
  /* build 240 (user): mode 'same' = only a table this department already has; mode 'new' = that or an empty table; both never
     seat anyone at another department's table (the re-seat uses them so every department gets its own table first) */
  if (mode === 'same') return '';
  for (let n = 1; n <= max; n++) if (ok(n) && !use[n]) return n;
  if (!t.count) { let n = max; while (skip.has(n)) n++; return n; }
  if (mode === 'new') return '';
  for (let n = 1; n <= max; n++) if (ok(n)) return n;
  /* build 205: every table left is kept for other departments (a department missing from the plan, or a walk-in): rather than no
     table at all, take a free seat at the table with the most free seats. VIP, committee and vegetarian tables are never used. */
  const keep = new Set(t.reserved.concat((t.deptMap && t.deptMap[norm_(COMMITTEE_DEPT)]) || [], (t.deptMap && t.deptMap[norm_(VEG)]) || []));
  let best = '', most = 0;
  for (let n = 1; n <= max; n++) { const free = t.seats - (use[n] || 0); if (!keep.has(n) && free > most) { most = free; best = n; } }
  return best;
}
/** Staff: seat everyone again from scratch, department by department (after the table details are confirmed). */
function apiReassignTables(pin) {
  apiCheckPin(pin);
  const lock = lockOrFail_();
  try {
    const s = settings_(), t = tableSettings_(s), r = ss_().getSheetByName(SHEET), all = rows_(r);
    const order = departments_(s).map(norm_);
    const idx = all.map((x, i) => i).filter(i => String(all[i][C.NAME]).trim() !== '');
    const rank = d => { const k = order.indexOf(norm_(d)); return k < 0 ? 9999 : k; };
    const time = x => x[C.AT] instanceof Date ? x[C.AT].getTime() : 0;
    idx.sort((a, b) => rank(all[a][C.DEPT]) - rank(all[b][C.DEPT]) || String(all[a][C.DEPT]).localeCompare(String(all[b][C.DEPT])) || time(all[a]) - time(all[b]));
    const done = [], out = all.map(x => [x[C.TABLE]]), pre = seatsList_();
    /* build 240 (user): departments never mix while tables last.
       0) vegetarian, committee and hand-set tables first;
       1) every department gets its own table (even a department of 1 or 2), biggest department first;
       2) the rest of the bigger departments take the empty tables still left;
       3) only then is anyone without a seat put on a free seat at another table. */
    const place = (i, tb, d) => { out[i] = [tb]; const row = all[i].slice(); row[C.TABLE] = tb; row[C.DEPT] = d; done.push(row); };
    const dOf = i => seatDept_(t, all[i][C.NAME], all[i][C.SID], all[i][C.EMAIL], all[i][C.DEPT]);
    const groups = {}, gOrder = [];
    /* build 240 (user): nobody already at a VIP, committee or vegetarian table is moved; those tables are left exactly as they are */
    const guard = new Set(t.reserved.concat((t.deptMap && t.deptMap[norm_(COMMITTEE_DEPT)]) || [], vegTables_(t)));
    const stay = i => { const n = parseInt(all[i][C.TABLE], 10); return n > 0 && guard.has(n); };
    idx.forEach(i => { if (stay(i)) place(i, parseInt(all[i][C.TABLE], 10), dOf(i)); });
    idx.forEach(i => { if (stay(i)) return; const fixed = (isVeg_(all[i]) && vegTable_(done, t)) || committeeTable_(t, all[i][C.NAME], all[i][C.SID], all[i][C.EMAIL]) || assignedTable_(pre, all[i][C.NAME], all[i][C.SID], all[i][C.EMAIL]);
      if (fixed) { place(i, fixed, dOf(i)); return; }
      const d = dOf(i), k = norm_(d); if (!groups[k]) { groups[k] = { d: d, list: [] }; gOrder.push(k); } groups[k].list.push(i); });
    const G = gOrder.map(k => groups[k]).sort((a, b) => b.list.length - a.list.length);   /* stable: same size keeps the department order */
    /* build 241 (user): each department stays together. A department first fills whole tables of its own (10 at a table),
       then what is left of it (fewer than a table) sits together at ONE table: its own when enough empty tables are left for
       every group still waiting, else beside another small group with room for all of them (the tightest fit). Only when no
       table can take a group whole is it split over the free seats left. */
    /* build 241: tables given to people by hand (Assigned Seats) are also left out of the packing; their free seats are only
       used in the last step, for people no table can take whole */
    const S = t.seats, keepT = new Set(t.reserved.concat(Array.from(t.mapped || []), pre.map(x => x.table)));
    const use = {}; done.forEach(x => { const n = parseInt(x[C.TABLE], 10); if (n > 0) use[n] = (use[n] || 0) + 1; });
    const top = t.count || (Math.max.apply(null, [0].concat(Object.keys(use).map(Number), t.reserved, Array.from(t.mapped || []))) + 300);
    const free = n => S - (use[n] || 0);
    const bins = []; for (let n = 1; n <= top; n++) if (!keepT.has(n) && free(n) > 0) bins.push(n);
    const put = (i, n, d) => { place(i, n, d); if (n) use[n] = (use[n] || 0) + 1; };
    const left = [];
    G.forEach(g => {
      let list = g.list.slice();
      /* a department given its own tables in "Department tables" sits there first */
      if (t.deptMap && t.deptMap[norm_(g.d)]) list = list.filter(i => { const tb = assignTable_(done, g.d, t, 'same'); if (tb) { put(i, tb, g.d); return false; } return true; });
      while (list.length >= S) { const n = bins.find(b => !use[b]); if (!n) break; list.splice(0, S).forEach(i => put(i, n, g.d)); }
      if (list.length) left.push({ d: g.d, list: list });
    });
    left.sort((a, b) => b.list.length - a.list.length);
    const rest = [];
    left.forEach((g, k) => {
      const need = g.list.length, empties = bins.filter(b => !use[b]);
      let n = '', best = 0;
      if (empties.length < left.length - k) bins.forEach(b => { const f = free(b); if (use[b] && f >= need && (!n || f < best)) { n = b; best = f; } });
      if (!n && empties.length) n = empties[0];
      if (n && free(n) >= need) g.list.forEach(i => put(i, n, g.d)); else g.list.forEach(i => rest.push([i, g.d]));
    });
    rest.forEach(([i, d]) => put(i, assignTable_(done, d, t), d));
    if (all.length) r.getRange(2, C.TABLE + 1, all.length, 1).setNumberFormat('0').setValues(out.map(x => [x[0] === undefined ? '' : x[0]]));
    SpreadsheetApp.flush();
    return apiRegSettings(pin);
  } finally { lock.releaseLock(); }
}
/** Staff: save the committee list [{name, sid}]. Committee members already registered move to the Urusetia tables now;
 *  people taken off the list who still sit there are seated again with their own department. */
function apiSaveCommittee(pin, list) {
  apiCheckPin(pin);
  const keep = (list || []).slice(0, 300).map(x => ({ name: clean_(x && x.name).slice(0, 120), sid: clean_(x && x.sid).slice(0, 80), dept: clean_(x && x.dept).slice(0, 160),
    table: parseInt(x && x.table, 10) > 0 ? Math.min(500, parseInt(x.table, 10)) : "" })).filter(x => x.name || x.sid || x.dept);
  const lock = lockOrFail_();
  try {
    setSetting_('Committee', JSON.stringify(keep));
    const t = tableSettings_(settings_()), sec = t.deptMap[norm_(COMMITTEE_DEPT)] || [];
    let moved = 0;
    if (sec.length) {
      const r = ss_().getSheetByName(SHEET), all = rows_(r);
      all.forEach((x, i) => {
        if (String(x[C.NAME]).trim() === '') return;
        const isC = isCommittee_(t, x[C.NAME], x[C.SID], x[C.EMAIL], x[C.DEPT]), at = parseInt(x[C.TABLE], 10), atSec = sec.indexOf(at) >= 0;
        if (isVeg_(x) && vegTables_(t).indexOf(at) >= 0) return;   /* vegetarians keep the vegetarian table */
        const fixed = isC ? committeeTable_(t, x[C.NAME], x[C.SID], x[C.EMAIL]) : "";
        if (fixed ? at === fixed : isC === atSec) return;
        const others = all.filter((y, j) => j !== i && String(y[C.NAME]).trim() !== '');
        const tb = fixed || assignTable_(others, isC ? COMMITTEE_DEPT : x[C.DEPT], t);
        x[C.TABLE] = tb; r.getRange(i + 2, C.TABLE + 1).setNumberFormat('0').setValue(tb); moved++;
      });
      SpreadsheetApp.flush();
    }
    return { committee: keep, moved: moved, tables: sec };
  } finally { lock.releaseLock(); }
}
/** Staff: save the per-person table list [{name, id, dept, table}] (replaces the sheet). Staff already registered
 *  move to their table now. */
function apiSaveSeats(pin, list) {
  apiCheckPin(pin);
  const keep = (list || []).slice(0, 3000).map(x => [clean_(x && x.name).slice(0, 120), clean_(x && x.id).slice(0, 120), clean_(x && x.dept).slice(0, 120),
    parseInt(x && x.table, 10) > 0 ? Math.min(500, parseInt(x.table, 10)) : '']).filter(x => (x[0] || x[1]) && x[3]);
  const lock = lockOrFail_();
  try {
    const sh = seatsSheet_();
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, SEAT_HEAD.length).clearContent();
    if (keep.length) { sh.getRange(2, 1, keep.length, 3).setNumberFormat('@'); sh.getRange(2, 1, keep.length, SEAT_HEAD.length).setValues(keep); }
    const pre = seatsList_(), r = ss_().getSheetByName(SHEET), all = rows_(r), vt0 = tableSettings_(settings_());
    let moved = 0;
    all.forEach((x, i) => {
      if (String(x[C.NAME]).trim() === '') return;
      const tb = assignedTable_(pre, x[C.NAME], x[C.SID], x[C.EMAIL]);
      if (isVeg_(x) && vegTables_(vt0).indexOf(parseInt(x[C.TABLE], 10)) >= 0) return;   /* vegetarians keep the vegetarian table */
      if (tb && parseInt(x[C.TABLE], 10) !== tb) { r.getRange(i + 2, C.TABLE + 1).setNumberFormat('0').setValue(tb); moved++; }
    });
    SpreadsheetApp.flush(); cacheDrop_();
    return { count: keep.length, moved: moved, assigned: pre };
  } finally { lock.releaseLock(); }
}
/** Staff: set table numbers by hand, e.g. [{staffId:'UOC1001', table:5}] ('' clears). */
function apiSetTables(pin, list) {
  apiCheckPin(pin);
  const lock = lockOrFail_();
  try {
    const r = ss_().getSheetByName(SHEET), all = rows_(r), want = {};
    (list || []).slice(0, 2000).forEach(x => { const k = idKey_(x && x.staffId); if (k) want[k] = parseInt(x.table, 10) > 0 ? Math.min(500, parseInt(x.table, 10)) : ''; });
    let n = 0;
    all.forEach((x, i) => { const k = idKey_(x[C.SID]); if (k && Object.prototype.hasOwnProperty.call(want, k)) { r.getRange(i + 2, C.TABLE + 1).setNumberFormat('0').setValue(want[k]); n++; } });
    SpreadsheetApp.flush();
    return { changed: n };
  } finally { lock.releaseLock(); }
}
/** Staff: who sits where, one line per table (VIP guests included). */
function tablesSummary_() {
  const rows = rows_(ss_().getSheetByName(SHEET)).filter(x => String(x[C.NAME]).trim() !== '');
  const vipT = new Set(tableSettings_(settings_()).reserved);
  const by = {}, add = (n, d) => { const k = n > 0 ? n : 0; (by[k] = by[k] || { table: k, count: 0, depts: {} }).count++; by[k].depts[d] = (by[k].depts[d] || 0) + 1; };
  vips_().forEach(v => add(parseInt(v.table, 10), 'VIP'));
  rows.forEach(x => add(parseInt(x[C.TABLE], 10), String(x[C.DEPT] || '')));
  vipT.forEach(k => { if (!by[k]) by[k] = { table: k, count: 0, depts: {} }; });
  return Object.keys(by).map(Number).sort((a, b) => (a || 1e9) - (b || 1e9)).map(k => ({ table: k, vip: vipT.has(k), count: by[k].count, depts: Object.keys(by[k].depts).map(d => d + (by[k].depts[d] > 1 ? ' (' + by[k].depts[d] + ')' : '')) }));
}

/* ------------------------------------------------------------------ */
/* VIP guests: added by the committee (no lucky draw, no voting)        */
/* ------------------------------------------------------------------ */
function vips_() {
  const sh = ss_().getSheetByName(VIPS);
  return sh && sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, VIP_HEAD.length).getValues().filter(x => String(x[0]).trim())
    .map(x => ({ name: String(x[0]).trim(), title: String(x[1] || '').trim(), table: parseInt(x[2], 10) > 0 ? parseInt(x[2], 10) : '', notes: String(x[3] || '').trim() })) : [];
}
/** Staff: save the whole VIP list. VIPs without a table are seated at a VIP table with a free seat. */
function apiSaveVips(pin, list) {
  apiCheckPin(pin);
  const lock = lockOrFail_();
  try {
    const s = settings_(), t = tableSettings_(s);
    const vs = (list || []).map(v => ({ name: clean_(v && v.name), title: clean_(v && v.title), table: parseInt(v && v.table, 10) > 0 ? parseInt(v.table, 10) : '', notes: clean_(v && v.notes) }))
      .filter(v => v.name).slice(0, 300);
    const use = {};
    rows_(ss_().getSheetByName(SHEET)).forEach(x => { const n = parseInt(x[C.TABLE], 10); if (n > 0) use[n] = (use[n] || 0) + 1; });
    vs.forEach(v => { if (v.table) use[v.table] = (use[v.table] || 0) + 1; });
    vs.forEach(v => { if (v.table) return; const k = t.reserved.find(n => (use[n] || 0) < t.seats); if (k) { v.table = k; use[k] = (use[k] || 0) + 1; } });
    const sh = ss_().getSheetByName(VIPS);
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, VIP_HEAD.length).clearContent();
    if (vs.length) sh.getRange(2, 1, vs.length, VIP_HEAD.length).setValues(vs.map(v => [v.name, v.title, v.table, v.notes, new Date()]));
    SpreadsheetApp.flush();
    return apiRegSettings(pin);
  } finally { lock.releaseLock(); }
}

/** Register one person with a random lucky number. One registration per staff ID, per name and per phone. */
/* ------------------------------------------------------------------ */
/* Staff photos (selfie or full body, taken when registering)           */
/* ------------------------------------------------------------------ */
const imgOk_ = (v, max) => { v = String(v || ''); return v && v.length <= max && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v) ? v : ''; };
/* HD copy of a staff photo (PATCH-hd-photo-Code.gs.md): split over HD_COLS cells after 'Updated At' (a cell holds at most 50 000 characters) */
const HD_COLS = 10, HD_PART = 45000;
const hdOk_ = v => { v = String(v || ''); return v && v.length <= HD_COLS * HD_PART && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v) ? v : ''; };
function savePhoto_(sid, name, photo, thumb, hd) {
  sid = idKey_(sid); photo = imgOk_(photo, 49000); thumb = imgOk_(thumb, 20000); hd = hdOk_(hd);
  if (!sid || !photo) return false;
  const sh = ss_().getSheetByName(STAFF_PH);
  if (sh.getLastColumn() < SP_HEAD.length + HD_COLS) {
    const heads = []; for (let k = 1; k <= HD_COLS; k++) heads.push('HD' + k);
    sh.getRange(1, SP_HEAD.length + 1, 1, HD_COLS).setValues([heads]).setFontWeight('bold');
  }
  const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(x => idKey_(x[0])) : [];
  const parts = []; for (let k = 0; k < HD_COLS; k++) parts.push(hd ? hd.substr(k * HD_PART, HD_PART) : '');
  const i = ids.indexOf(sid), row = [sid, clean_(name), photo, thumb, new Date()].concat(parts);
  const r = i >= 0 ? i + 2 : sh.getLastRow() + 1;
  sh.getRange(r, 1, 1, row.length).setNumberFormat('@').setValues([row]);
  return true;
}
/** Photos of a few staff members: {sid: {photo, thumb}} (reads only the rows needed). photo = the HD copy when there is one. */
function staffPhotos_(sids) {
  const want = new Set((sids || []).map(idKey_).filter(Boolean)), out = {};
  const sh = ss_().getSheetByName(STAFF_PH);
  if (!want.size || !sh || sh.getLastRow() < 2) return out;
  const width = Math.min(sh.getLastColumn(), SP_HEAD.length + HD_COLS);
  sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().forEach((x, i) => {
    const k = idKey_(x[0]); if (!want.has(k) || out[k]) return;
    const v = sh.getRange(i + 2, 1, 1, width).getValues()[0];
    const hd = v.slice(SP_HEAD.length).map(p => String(p || '')).join('');
    out[k] = { photo: hd.indexOf('data:image/') === 0 ? hd : String(v[2] || ''), thumb: String(v[3] || ''), small: String(v[2] || '') };
  });
  return out;
}
function apiRegister(form) {
  const r = apiRegisterRow_(form);
  if (form && form.photo && r && r.staffId) { try { if (savePhoto_(r.staffId, r.name, form.photo, form.thumb, form.hd)) r.hasPhoto = true; } catch (e) {} }
  return r;
}
/** Public: add or change your own photo (staff ID + name must match your registration). */
function apiSetMyPhoto(form) {
  form = form || {};
  const sid = idKey_(form.staffId), nk = nameKey_(form.name);
  const x = sid && nk ? rows_(ss_().getSheetByName(SHEET)).find(r => idKey_(r[C.SID]) === sid && nameKey_(r[C.NAME]) === nk) : null;
  if (!x) throw new Error('We couldn’t find your registration. Please register first.');
  if (!imgOk_(form.photo, 49000)) throw new Error('That photo can’t be used. Please choose a JPG or PNG picture.');
  /* SECURITY (2026-12-21): anyone may add a FIRST photo; changing an existing one needs the phone that registered, or the desk PIN */
  if (!photoOwner_(form, x) && staffPhotos_([sid])[sid]) throw new Error('This registration already has a photo. To change it, use the phone you registered with, or ask the registration desk.');
  const lock = lockOrFail_();
  try { savePhoto_(sid, String(x[C.NAME]), form.photo, form.thumb, form.hd); SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
  try { CacheService.getScriptCache().remove('voteListBase'); } catch (e) {}   /* build 206: a nominee's new photo shows on the voting page at once */
  return { ok: true };
}
/** The phone that registered this row, or the registration desk (staff PIN). */
function photoOwner_(form, row) {
  if (String(form.pin || '').trim()) { if (String(form.pin).trim() !== staffPin_(settings_())) pinWrong_('Wrong staff PIN.'); return true; }
  const dev = String(form.deviceId || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 64);
  return !!dev && String(row[C.DEV] || '') === dev;
}
/** Staff: a winner's photo for the big screen. */
function apiStaffPhoto(pin, sid) {
  apiCheckPin(pin);
  const p = staffPhotos_([sid])[idKey_(sid)];
  return p ? p.photo : '';
}
function apiRegisterRow_(form) {
  form = form || {};
  const s = settings_();
  const desk = String(form.pin || '') !== '';
  if (desk && String(form.pin).trim() !== staffPin_(s)) pinWrong_('Wrong staff PIN. Reload the registration desk page and enter it again.');
  /* WORK EMAIL: with "Staff ID required" = NO, staff may register with their work email as the ID */
  const rawId = String(form.staffId || '').trim().toLowerCase();
  const emailId = !yes_(s['Staff ID required'], 'YES') && /^[a-z0-9][^\s@]*@[a-z0-9.-]+\.[a-z]{2,}$/.test(rawId);   /* starts with a letter or digit (no formula) */
  /* Guests without a staff ID (VIPs, partners, invited guests): at the registration desk, or on their own phone with the guest QR. */
  /* internal staff event: no guest registration */
  const guest = false;
  if (form.guest === true) throw new Error('Registration is for staff only. Please register with your Staff ID.');
  const name = safeText_(form.name), sid = guest ? '' : (emailId ? rawId : idKey_(form.staffId)), phone = phoneKey_(form.phone);
  const org = guest ? 'Guest' : emailId ? (ORGS.find(o => o === String(form.org || '').trim()) || 'Other')
    : (orgFromSid_(idKey_(form.staffId), String(form.org || '').trim()) || ORGS.find(o => o === String(form.org || '').trim()) || 'Other');   /* UOC = University of Cyberjaya or Cyberjaya College Central (staff choose) */
  const dept = guest ? (safeText_(form.company) || 'Guest') : regDept_(s, name, safeText_(form.dept));   /* dashboard department fixes apply */
  const device = String(form.deviceId || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 64);
  if (!name) throw new Error('Please enter your name.');
  /* build 249 (user): any name is accepted, a nickname too; staff are matched by their work email */
  if (!sid) throw new Error(emailId || !yes_(s['Staff ID required'], 'YES') ? 'Please enter your work email.' : 'Please enter your staff ID.');
  const gender = gender_(form.gender);
  const meal = /^veg/i.test(String(form.meal || '').trim()) ? VEG : '';   /* "Vegetarian meal" ticked on the form */   /* Male / Female: puts them in the King or the Queen list */
  /* gender is no longer asked: Best Dress nominees are chosen by the committee */
  if (!phone && guest && !desk) throw new Error('Please enter your phone number. You’ll also use it to vote for King & Queen.');
  const email = guest ? '' : (emailId ? rawId : String(form.email || '').trim().toLowerCase());
  if (!guest && email){ const em = emailCheck_(email, s); if (em) throw new Error(em); }   /* official email domains (Settings: "Staff email domains" / "Blocked email domains") */
  /* only staff IDs that start with an allowed prefix (e.g. UOC, MG, SMR); a work email is not checked against the prefixes */
  const pre = prefixes_(s);
  if (!guest && !emailId && sid && pre.length && !pre.some(p => sid.indexOf(p) === 0))
    throw new Error('Staff ID must start with ' + pre.join(', ').replace(/, ([^,]*)$/, ' or $1') + '. Please check it, or go to the registration counter.');
  /* staff register as staff only: checked against the HR staff list when it has been pasted in */
  /* allowed list (RSVP / HR, uploaded on the dashboard): only staff on it can register on their phone; the registration desk can still register walk-ins */
  const sl = (desk || guest) ? { size: 0 } : staffList_();   /* SPEED: the desk never checks the list, so it is not read */
  /* committee members (dashboard → Committee) can always register on their phone, RSVP or not; they get the committee tables */
  if (sl.size && !desk && !guest && !isCommittee_(tableSettings_(s), name, sid, email, dept)) {
    const okId = sid && sl.ids.has(sid);
    const okEmail = email && sl.emails.has(email);
    const nk0 = nameKey_(name), toks = nk0.split(' ').filter(w => w && !/^(bin|binti|bt|b|al|ap|a\/l|a\/p)$/.test(w));
    const okName = !sl.ids.size && !sl.emails.size && toks.length && sl.nameList.some(n => n === nk0 || (toks.length >= 2 && toks.every(w => (' ' + n + ' ').indexOf(' ' + w + ' ') >= 0)));
    if (!(okId || okEmail || okName)) {
      if (!sl.ids.size && sl.emails.size && !email) throw new Error('Please enter the email you used for the RSVP.');
      throw new Error('We couldn’t find you on the RSVP list. Please check your ' + (sl.ids.size ? 'Staff ID' : sl.emails.size ? 'email' : 'name') + ', or go to the registration counter.');
    }
  }
  if (phone && (phone.length < 9 || phone.length > 15)) throw new Error('Please check your phone number.');
  if (!org) throw new Error('Please choose your organisation.');
  if (!dept) throw new Error('Please choose your department.');
  if (!isOpen_(s)) throw new Error('Registration is closed. Please ask at the registration counter.');

  /* LOAD (500 people at once): everything that doesn't depend on the registration rows is worked out BEFORE the lock,
     so each person holds the lock as briefly as possible (committee / assigned seats read the settings + "Assigned Seats" sheet) */
  const ts = tableSettings_(s), fixedTable = committeeTable_(ts, name, sid, email) || assignedTable_(seatsList_(), name, sid, email);
  const seatD = fixedTable ? '' : seatDept_(ts, name, sid, email, dept);
  const lock = LockService.getScriptLock();
  /* wait up to 28 s for our turn (the phone keeps retrying for ~3 minutes after that) */
  if (!lock.tryLock(28000)) throw new Error('Lots of people are registering right now. Please try again.');
  try {
    const r = ss_().getSheetByName(SHEET);
    /* SPEED (build 198): one read while holding the lock (was two calls plus another for the last row); the next person waits less */
    const all = r.getDataRange().getValues().slice(1), last = all.length + 1;
    const data = all.filter(x => String(x[C.NAME]).trim() !== '');
    const nk = nameKey_(name);
    const byId = sid ? data.find(x => idKey_(x[C.SID]) === idKey_(sid)) : null;
    const byName = nk ? data.find(x => nameKey_(x[C.NAME]) === nk) : null;   /* build 307: an empty key never matches another row */

    // The same person coming back (same staff ID / email with the same name, or on the same phone): show their original number.
    if (byId && (nameKey_(byId[C.NAME]) === nk || (device && String(byId[C.DEV]) === device))) return already_(byId);
    if (!sid && byName && !idKey_(byName[C.SID])) return already_(byName);
    // Registered before Staff ID was added to the form: attach the staff ID to that row.
    if (sid && !byId && byName && !idKey_(byName[C.SID])) {
      const i = all.findIndex(x => x === byName || (Number(x[C.NO]) === Number(byName[C.NO]) && nameKey_(x[C.NAME]) === nk));
      if (i >= 0) r.getRange(i + 2, C.SID + 1).setNumberFormat('@').setValue(sid);
      byName[C.SID] = sid;
      return already_(byName);
    }

    // Someone else's details: refuse without revealing anything.
    if (byId) throw new Error((emailId ? 'This email' : 'This staff ID') + ' has already been registered. If it’s yours, please go to the registration counter.');
    /* names can be short ("Ali"), so two people may share one: only the staff ID must be unique */
    if (phone && data.some(x => phoneKey_(x[C.PHONE]) === phone)) throw new Error('This phone number has already been registered. If it’s yours, please go to the registration counter.');
    if (email && data.some(x => String(x[C.EMAIL] || '').trim().toLowerCase() === email)) throw new Error('This email has already been registered. If it’s yours, please go to the registration counter.');

    // One person per phone (the registration desk is exempt).
    if (!desk && device) {
      const byDevice = data.find(x => String(x[C.DEV]) === device);
      if (byDevice) throw new Error('This phone has already been used to register ' + String(byDevice[C.NAME]) + '. Each person registers on their own phone. For help, please go to the registration counter.');
    }

    const used = new Set(data.map(x => Number(x[C.NO])).filter(n => n > 0));
    const rg = range_(s), lo = rg.from, hi = rg.to;
    let free = 0; for (let k = lo; k <= hi && free === 0; k++) if (!used.has(k)) free++;
    if (!free) throw new Error('All lucky numbers are taken. Please ask at the registration counter.');
    let n;
    do { n = lo + Math.floor(Math.random() * (hi - lo + 1)); } while (used.has(n));
    const vegT = meal ? vegTable_(data, ts) : '';   /* vegetarian table first, while it has seats */
    const table = vegT || fixedTable || assignTable_(data, seatD, ts);   /* only the free-table pick needs the fresh rows */
    const row = last + 1;
    r.getRange(row, 1, 1, HEADERS.length)
      .setNumberFormats([['0', '@', '@', '@', 'dd/mm/yyyy h:mm am/pm', '@', '@', '@', '@', '0', '@', '@']])
      .setValues([[n, name, sid, dept, new Date(), desk ? 'Registration desk' : device, phone, org, email, table, gender, meal]]);
    SpreadsheetApp.flush();
    return { status: 'ok', luckyNo: n, name: name, staffId: sid, org: org, dept: dept, table: showTable_(s) ? table : '', meal: meal };
  } finally {
    lock.releaseLock();
  }
}

/** Public: the latest details of someone already registered (e.g. their table after re-seating). */
function apiMyReg(form) {
  const sid = idKey_(form && form.staffId), nk = nameKey_(form && form.name);
  if (!sid || !nk) return { status: 'none' };
  const x = rows_(ss_().getSheetByName(SHEET)).find(r => idKey_(r[C.SID]) === sid && nameKey_(r[C.NAME]) === nk);
  return x ? already_(x) : { status: 'none' };
}

/** Staff: everything the offline backup (offline.html) needs: registrations, prizes, winners, settings, votes and photos. */
function apiOfflineExport(pin) {
  apiCheckPin(pin);
  const ss = ss_(), out = { at: new Date().toISOString() };
  [SHEET, PRIZES, WINNERS, SETTINGS, VOTES, PHOTOS, LSA].forEach(n => {
    const sh = ss.getSheetByName(n);
    out[n] = sh && sh.getLastRow() ? sh.getDataRange().getValues().map(r => r.map(v => v instanceof Date ? { __d: v.toISOString() } : v)) : [];
  });
  /* songs uploaded on the dashboard: only the list (an object, not a sheet); offline.html downloads each with apiSongGet */
  try { out.__songs = { list: apiSongList() }; } catch (e) { out.__songs = { list: [] }; }
  return out;
}

/** Staff: winners drawn on the offline backup, sent back after the event. Rows in the 'Lucky Draw' column order.
 *  A winner already in the sheet (same ID), or a lucky number already won, is skipped. */
function apiImportWinners(pin, rows) {
  apiCheckPin(pin);
  const lock = lockOrFail_();
  try {
    const wn = ss_().getSheetByName(WINNERS);
    const have = wn.getLastRow() > 1 ? wn.getRange(2, 1, wn.getLastRow() - 1, W_HEAD.length).getValues() : [];
    const ids = new Set(have.map(x => String(x[W.ID]).trim()));
    const won = new Set(have.filter(x => x[W.STATUS] === 'Called' || x[W.STATUS] === 'Collected').map(x => Number(x[W.NO])));
    let added = 0, skipped = 0;
    (rows || []).slice(0, 500).forEach(r => {
      if (!Array.isArray(r) || r.length < 9) { skipped++; return; }
      const id = String(r[0] || '').trim(), no = Number(r[3]);
      if (!id || ids.has(id) || (won.has(no) && (r[8] === 'Called' || r[8] === 'Collected'))) { skipped++; return; }
      const at = r[1] && r[1].__d ? new Date(r[1].__d) : (r[1] ? new Date(r[1]) : new Date());
      wn.appendRow([id, isNaN(at) ? new Date() : at, clean_(r[2]), no, clean_(r[4]), clean_(r[5]), clean_(r[6]), Number(r[7]) || 0,
        ['Called', 'Collected', 'Not present', 'Removed'].indexOf(String(r[8])) >= 0 ? String(r[8]) : 'Collected', "'" + String(r[9] || ''), clean_(r[10])]);
      ids.add(id); if (r[8] === 'Called' || r[8] === 'Collected') won.add(no); added++;
    });
    SpreadsheetApp.flush();
    return { added: added, skipped: skipped };
  } finally { lock.releaseLock(); }
}

/* ------------------------------------------------------------------ */
/* Long Service Award: recipients picked from the registrations         */
/* ------------------------------------------------------------------ */
function lsaRows_() {
  const sh = ss_().getSheetByName(LSA);
  return sh && sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, LSA_HEAD.length).getValues().filter(r => String(r[2]).trim()) : [];
}
function apiLsaState(pin) {
  apiCheckPin(pin);
  const s = settings_();
  const list = lsaRows_().sort((a, b) => (Number(a[0]) || 999) - (Number(b[0]) || 999)).map(r => ({
    staffId: String(r[1] || '').trim(), name: String(r[2]).trim(), dept: String(r[3] || '').trim(), org: String(r[4] || '').trim(),
    years: String(r[5] || '').trim(), note: String(r[6] || '').trim(), music: String(r[9] || '').trim(), hasPhoto: String(r[7] || '').indexOf('data:image/') === 0 }));
  return { title: String(s['Long service award title'] || 'Long Service Award').trim() || 'Long Service Award', music: String(s['Long service music'] || '').trim(), recipients: list };
}
function apiLsaPhotos(pin) {
  apiCheckPin(pin);
  const out = {}; lsaRows_().forEach(r => { const k = String(r[1] || r[2]).trim(); if (String(r[7] || '').indexOf('data:image/') === 0) out[k] = String(r[7]); });
  return out;
}
/** Staff: save the recipients (in order) and the title / music. Photos stay with each person. */
function apiSaveLsa(pin, o) {
  apiCheckPin(pin);
  const lock = lockOrFail_();
  try {
    const sh = ss_().getSheetByName(LSA), old = {};
    lsaRows_().forEach(r => { old[String(r[1] || r[2]).trim()] = String(r[7] || ''); });
    const songOk = m => !m || /^https:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\/[^\s"'<>]+$/i.test(m) || /^([\w\-. \/]+|https:\/\/[^\s"'<>]+)\.(mp3|m4a|aac|ogg|wav)(#t=\d+)?$/i.test(m);
    const list = ((o && o.recipients) || []).slice(0, 200).map((x, i) => ({ sid: idKey_(x.staffId), name: clean_(x.name), dept: clean_(x.dept), org: clean_(x.org), years: clean_(x.years), note: clean_(x.note), music: String((x && x.music) || '').trim().slice(0, 300) })).filter(x => x.name);
    list.forEach(x => { if (!songOk(x.music)) throw new Error('Music for ' + x.name + ' must be an MP3 file name (like song.mp3) or a YouTube link.'); });
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, LSA_HEAD.length).clearContent();
    if (typeof sh.getLastColumn === 'function' && sh.getLastColumn() < LSA_HEAD.length) sh.getRange(1, LSA_HEAD.length).setValue(LSA_HEAD[LSA_HEAD.length - 1]).setFontWeight('bold');
    if (list.length) sh.getRange(2, 1, list.length, LSA_HEAD.length).setNumberFormat('@').setValues(list.map((x, i) => [i + 1, x.sid, x.name, x.dept, x.org, x.years, x.note, old[x.sid || x.name] || '', new Date(), x.music]));
    if (o && o.title !== undefined) setSetting_('Long service award title', clean_(o.title) || 'Long Service Award');
    if (o && o.music !== undefined) {
      const m = String(o.music || '').trim().slice(0, 300);
      if (m && !(/^https:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\/[^\s"'<>]+$/i.test(m) || /^([\w\-. \/]+|https:\/\/[^\s"'<>]+)\.(mp3|m4a|aac|ogg|wav)(#t=\d+)?$/i.test(m))) throw new Error('Music must be an MP3 file name (like longservice.mp3) or a YouTube link.');
      setSetting_('Long service music', m);
    }
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return apiLsaState(pin);
}
function apiSaveLsaPhoto(pin, key, photo) {
  apiCheckPin(pin);
  key = clean_(key); photo = String(photo || '');
  if (photo && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(photo)) throw new Error('That photo can’t be used. Please choose a JPG or PNG picture.');
  if (photo.length > 49000) throw new Error('That photo is too large. Please choose a smaller picture.');
  const lock = lockOrFail_();
  try {
    const sh = ss_().getSheetByName(LSA), rows = lsaRows_();
    const i = rows.findIndex(r => String(r[1] || r[2]).trim() === key);
    if (i < 0) throw new Error('Save the recipient list first, then add the photo.');
    const all = sh.getRange(2, 1, sh.getLastRow() - 1, LSA_HEAD.length).getValues();
    const j = all.findIndex(r => String(r[1] || r[2]).trim() === key);
    sh.getRange(j + 2, 8, 1, 2).setValues([[photo, new Date()]]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return { ok: true, key: key };
}

function apiCheckPin(pin) {
  const p = staffPin_(settings_());
  if (!p || String(pin || '').trim() !== p) pinWrong_('Wrong staff PIN.');
  return true;
}
/* SECURITY (2026-12-21): every wrong PIN is slowed and counted for an hour; the dashboard shows the count, so guessing
   is noticed. No lockout on purpose: a lockout would let anyone shut the committee out on the night. Use an 8+ digit PIN. */
function pinWrong_(msg) {
  try { const c = CacheService.getScriptCache(); c.put('pinBad', String((parseInt(c.get('pinBad'), 10) || 0) + 1), 3600); } catch (e) {}
  Utilities.sleep(400);
  throw new Error(msg);
}
function pinBad_() { try { return parseInt(CacheService.getScriptCache().get('pinBad'), 10) || 0; } catch (e) { return 0; } }

function apiDashboard(pin, lastVer) {
  apiCheckPin(pin);
  const tz = Session.getScriptTimeZone();
  const ts = tableSettings_(settings_());
  const out = {
    deptFix: deptFix_(settings_()), departments: formDepartments_(settings_()),
    vips: vips_(), vipTables: ts.reserved, seats: ts.seats, tables: ts.count, deptTables: ts.raw, committee: ts.committee, assigned: seatsList_(),
    rows: rows_(ss_().getSheetByName(SHEET)).filter(x => x[C.NAME] !== '').map(x => ({
      luckyNo: x[C.NO], name: String(x[C.NAME]), staffId: String(x[C.SID] || ''), phone: String(x[C.PHONE] || ''), org: String(x[C.ORG] || ''), dept: String(x[C.DEPT]), email: String(x[C.EMAIL] || ''), table: x[C.TABLE] || '', gender: gender_(x[C.GENDER]), meal: isVeg_(x) ? VEG : '',
      time: x[C.AT] instanceof Date ? Utilities.formatDate(x[C.AT], tz, 'h:mm a') : ''
    }))
  };
  /* 2026-12-19: the dashboard polls every few seconds; when nothing changed it gets {same:true} instead of every row again */
  const ver = hash_(JSON.stringify(out));
  if (lastVer && String(lastVer) === ver) return { same: true, ver: ver };
  out.ver = ver;
  return out;
}
/** Short text fingerprint (FNV-1a, 32-bit) of a string: the same text always gives the same result. */
function hash_(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36) + '.' + str.length.toString(36);
}

/* ------------------------------------------------------------------ */
/* Lucky draw                                                          */
/* ------------------------------------------------------------------ */
function range_(s) {
  let from = parseInt(s['Lucky number from'], 10), to = parseInt(s['Lucky number to'], 10);
  if (!(from >= 0)) from = 1;
  if (!(to > from)) to = Math.max(from + 1, 1000);
  return { from: from, to: Math.min(to, from + 99999) };
}
function drawSettings_(s) {
  const rg = range_(s);
  const dur = [5, 8, 10].indexOf(parseInt(s['Draw duration (seconds)'], 10)) >= 0 ? parseInt(s['Draw duration (seconds)'], 10) : 8;
  return { from: rg.from, to: rg.to, duration: dur, source: /^range$/i.test(String(s['Draw from'] || '').trim()) ? 'RANGE' : 'REGISTERED',
    introVideo: String(s['Intro video'] || '').trim(),
    winnerMusic: String(s['Winner music (YouTube)'] || '').trim(),
    tierMusic: { third: String(s['Third prize music'] || '').trim(), second: String(s['Second prize music'] || '').trim(), first: String(s['First prize music'] || '').trim(), grand: String(s['Grand prize music'] || '').trim() },
    prizeMusic: (function () { try { return JSON.parse(String(s['Prize music'] || '{}')) || {}; } catch (e) { return {}; } })(),
    introMusic: String(s['Intro music (YouTube)'] || '').trim(),
    guestsInDraw: true };
}
function setSetting_(key, value) {
  const sh = ss_().getSheetByName(SETTINGS);
  const vals = sh.getDataRange().getValues();
  const i = vals.findIndex(x => String(x[0]).trim() === key);
  /* text stays text: without this Google Sheets turns "1, 2" into a date (1 Feb) and "3, 4" into another */
  const row = i >= 0 ? i + 1 : sh.getLastRow() + 1;
  if (i < 0) sh.getRange(row, 1).setValue(key);
  const cell = sh.getRange(row, 2);
  if (typeof value === 'string') cell.setNumberFormat('@');
  cell.setValue(value);
  memoClear_(); cacheDrop_();
}
function drawData_() {
  const ss = ss_();
  const reg = rows_(ss.getSheetByName(SHEET)).filter(x => String(x[C.NAME]).trim() !== '' && Number(x[C.NO]) > 0);
  const pz = ss.getSheetByName(PRIZES), wn = ss.getSheetByName(WINNERS);
  const prizes = pz.getLastRow() > 1 ? pz.getRange(2, 1, pz.getLastRow() - 1, 3).getValues()
    .filter(x => String(x[0]).trim()).map(x => ({ name: String(x[0]).trim(), qty: Math.max(0, parseInt(x[1], 10) || 0), level: level_(x[2]) })) : [];
  const winners = wn.getLastRow() > 1 ? wn.getRange(2, 1, wn.getLastRow() - 1, W_HEAD.length).getValues().filter(x => String(x[W.ID]).trim()) : [];
  return { ss, reg, prizes, winners, wn, settings: drawSettings_(settings_()) };
}
/** The numbers that can still be drawn, depending on "Draw from". */
const isGuestRow_ = x => String(x[C.ORG] || '').trim() === 'Guest' && !idKey_(x[C.SID]);
function poolNumbers_(d) {
  const out = new Set(d.winners.map(w => Number(w[W.NO])));
  /* when guests are not in the lucky draw, their numbers are left out of the pool */
  if (!d.settings.guestsInDraw) d.reg.filter(isGuestRow_).forEach(x => out.add(Number(x[C.NO])));
  if (d.settings.source === 'RANGE') {
    const nums = [];
    for (let n = d.settings.from; n <= d.settings.to; n++) if (!out.has(n)) nums.push(n);
    return nums;
  }
  return d.reg.map(x => Number(x[C.NO])).filter(n => !out.has(n));
}
function drawState_(d) {
  d = d || drawData_();
  const pool = poolNumbers_(d);
  const taken = name => d.winners.filter(w => w[W.PRIZE] === name && (w[W.STATUS] === 'Called' || w[W.STATUS] === 'Collected')).length;
  const sample = pool.slice();
  for (let i = sample.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sample[i], sample[j]] = [sample[j], sample[i]]; }
  return {
    registered: d.reg.length, guests: d.reg.filter(isGuestRow_).length,
    poolCount: pool.length,
    poolSample: sample.slice(0, 300),
    settings: d.settings,
    prizes: d.prizes.map(p => ({ name: p.name, qty: p.qty, level: p.level || '', remaining: Math.max(0, p.qty - taken(p.name)) })),
    winners: d.winners.map(w => ({ id: String(w[W.ID]), prize: String(w[W.PRIZE] || ''), luckyNo: Number(w[W.NO]), name: String(w[W.NAME]), staffId: String(w[W.SID] || ''),
      dept: String(w[W.DEPT] || ''), phone: String(w[W.PHONE] || ''), org: String(w[W.ORG] || ''), calls: Number(w[W.CALLS]) || 0, status: String(w[W.STATUS]) }))
  };
}
function lockOrFail_() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) throw new Error('The system is busy. Please try again.');
  return lock;
}
function winnerRow_(prize, n, x, calls, status) {
  x = x || [];
  return [Utilities.getUuid().slice(0, 8), new Date(), prize, n, x.length ? String(x[C.NAME]) : 'Not registered', String(x[C.SID] || ''), String(x[C.DEPT] || ''),
    calls, status, "'" + String(x[C.PHONE] || ''), String(x[C.ORG] || '')];
}

function apiDrawState(pin) { apiCheckPin(pin); return drawState_(); }

/** Draw one random number that has never been drawn or removed. */
function apiDraw(pin, prizeName) {
  apiCheckPin(pin);
  const lock = lockOrFail_();
  try {
    const d = drawData_();
    if (d.winners.some(w => w[W.STATUS] === 'Called')) throw new Error('Finish the current winner first: mark the prize collected, or not present after 3 calls.');
    const st = drawState_(d);
    const open = st.prizes.filter(p => p.remaining > 0);
    /* 2026-12-19: the prize chosen on the screen, or an error (never silently another prize, e.g. from another session) */
    const prize = prizeName ? open.find(p => p.name === prizeName) : open[0];
    if (!prize && prizeName && open.length) throw new Error('That prize has already been fully drawn. The screen will refresh.');
    if (!prize) throw new Error('All prizes have been drawn.');
    const pool = poolNumbers_(d);
    if (!pool.length) throw new Error('No numbers left in the draw.');
    const n = pool[Math.floor(Math.random() * pool.length)];
    d.wn.appendRow(winnerRow_(prize.name, n, d.reg.find(r => Number(r[C.NO]) === n), 1, 'Called'));
    SpreadsheetApp.flush();
    return { state: drawState_() };
  } finally { lock.releaseLock(); }
}

/** call = call the number again (max 3), collected, noshow (only after 3 calls), undo (put the number back). */
function apiWinnerAction(pin, id, action) {
  apiCheckPin(pin);
  const lock = lockOrFail_();
  try {
    const wn = ss_().getSheetByName(WINNERS);
    const vals = wn.getLastRow() > 1 ? wn.getRange(2, 1, wn.getLastRow() - 1, W_HEAD.length).getValues() : [];
    const i = vals.findIndex(x => String(x[W.ID]) === String(id));
    if (i < 0) throw new Error('That result no longer exists. The page will refresh.');
    const row = i + 2, w = vals[i], calls = Number(w[W.CALLS]) || 0;
    if (action === 'call') {
      if (w[W.STATUS] !== 'Called') throw new Error('This winner has already been settled.');
      wn.getRange(row, W.CALLS + 1).setValue(Math.min(3, calls + 1));
    } else if (action === 'collected') {
      wn.getRange(row, W.STATUS + 1).setValue('Collected');
    } else if (action === 'noshow') {
      if (calls < 3) throw new Error('Call the number 3 times before marking not present.');
      wn.getRange(row, W.STATUS + 1).setValue('No-show');
    } else if (action === 'undo') {
      wn.deleteRow(row);
    } else throw new Error('Unknown action.');
    SpreadsheetApp.flush();
    return drawState_();
  } finally { lock.releaseLock(); }
}

/** Remove numbers by hand, for example guests who left early. */
function apiRemoveNumbers(pin, text) {
  apiCheckPin(pin);
  const nums = (String(text || '').match(/\d+/g) || []).map(Number);
  const lock = lockOrFail_();
  try {
    const d = drawData_();
    const out = new Set(d.winners.map(w => Number(w[W.NO])));
    const inRange = n => n >= d.settings.from && n <= d.settings.to;
    let removed = 0; const missing = [];
    nums.forEach(n => {
      const x = d.reg.find(r => Number(r[C.NO]) === n);
      if (!x && !(d.settings.source === 'RANGE' && inRange(n))) { missing.push(n); return; }
      if (out.has(n)) return;
      d.wn.appendRow(winnerRow_('', n, x, 0, 'Removed'));
      out.add(n); removed++;
    });
    SpreadsheetApp.flush();
    return { state: drawState_(), message: (removed ? removed + ' removed from the draw.' : 'Nothing removed.') + (missing.length ? ' Not in the draw: ' + missing.join(', ') + '.' : '') };
  } finally { lock.releaseLock(); }
}

/** Save the draw settings from the lucky draw page. */
function apiSaveDrawSettings(pin, o) {
  apiCheckPin(pin);
  o = o || {};
  const from = parseInt(o.from, 10), to = parseInt(o.to, 10), dur = parseInt(o.duration, 10);
  if (!(from >= 0) || !(to > from)) throw new Error('The lucky number range must go from a lower number to a higher number, for example 1 to 1000.');
  if (to - from > 99999) throw new Error('The range can have at most 100,000 numbers.');
  if ([5, 8, 10].indexOf(dur) < 0) throw new Error('Choose 5, 8 or 10 seconds.');
  const lock = lockOrFail_();
  try {
    const regs = rows_(ss_().getSheetByName(SHEET)).filter(x => Number(x[C.NO]) > 0).length;
    if (to - from + 1 < regs) throw new Error('The range is too small: ' + regs + ' people have already registered.');
    setSetting_('Lucky number from', from);
    setSetting_('Lucky number to', to);
    setSetting_('Draw duration (seconds)', dur);
    setSetting_('Draw from', o.source === 'RANGE' ? 'RANGE' : 'REGISTERED');
    if (o.guestsInDraw !== undefined) setSetting_('Guests in lucky draw', o.guestsInDraw ? 'YES' : 'NO');
    const vid = String(o.introVideo || '').trim().slice(0, 300);
    if (vid && !/^(https:\/\/[^\s"'<>]+|[\w\-. \/]+\.(mp4|webm|mov))$/i.test(vid)) throw new Error('The intro video must be a file name like intro.mp4 or a link starting with https://');
    setSetting_('Intro video', vid);
    const yt = v => { v = String(v || '').trim().slice(0, 300);
      const isYt = /^https:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\/[^\s"'<>]+$/i.test(v);
      const isFile = /^([\w\-. \/]+|https:\/\/[^\s"'<>]+)\.(mp3|m4a|aac|ogg|wav)(#t=\d+)?$/i.test(v);
      if (v && !isYt && !isFile) throw new Error('Music must be an MP3 file name (like winner.mp3) or a YouTube link.'); return v; };
    if (o.winnerMusic !== undefined) setSetting_('Winner music (YouTube)', yt(o.winnerMusic));
    if (o.introMusic !== undefined) setSetting_('Intro music (YouTube)', yt(o.introMusic));
    SpreadsheetApp.flush();
    return drawState_();
  } finally { lock.releaseLock(); }
}

/** Staff: a song for each prize, e.g. {"First prize":"first.mp3"} (MP3 file name or YouTube link; empty = automatic). */
function apiSavePrizeMusic(pin, map) {
  apiCheckPin(pin);
  const out = {};
  Object.keys(map || {}).slice(0, 50).forEach(k => {
    const v = String(map[k] || '').trim().slice(0, 300), name = clean_(k);
    if (!v || !name) return;
    const ok = /^https:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\/[^\s"'<>]+$/i.test(v) || /^([\w\-. \/]+|https:\/\/[^\s"'<>]+)\.(mp3|m4a|aac|ogg|wav)(#t=\d+)?$/i.test(v);
    if (!ok) throw new Error('Music for “' + name + '” must be an MP3 file name (like first.mp3) or a YouTube link.');
    out[name] = v;
  });
  setSetting_('Prize music', JSON.stringify(out));
  SpreadsheetApp.flush();
  return drawState_();
}

/** Replace the prize list (name + quantity, in draw order). */
function apiSavePrizes(pin, list) {
  apiCheckPin(pin);
  const seen = new Set();
  const rows = (list || []).map(p => [clean_(p && p.name), Math.max(1, Math.min(999, parseInt(p && p.qty, 10) || 1)), level_(p && p.level)])
    .filter(r => r[0] && !seen.has(r[0].toLowerCase()) && seen.add(r[0].toLowerCase()));
  if (!rows.length) throw new Error('Add at least one prize.');
  const lock = lockOrFail_();
  try {
    const pz = ss_().getSheetByName(PRIZES);
    if (pz.getLastRow() > 1) pz.getRange(2, 1, pz.getLastRow() - 1, 3).clearContent();
    pz.getRange(2, 1, rows.length, 3).setValues(rows);
    SpreadsheetApp.flush();
    return drawState_();
  } finally { lock.releaseLock(); }
}

/** After testing: scope "draw" clears draw results; scope "all" also clears every registration. */
function apiReset(pin, scope) {
  apiCheckPin(pin);
  const lock = lockOrFail_();
  try {
    const ss = ss_();
    const wn = ss.getSheetByName(WINNERS);
    if (wn.getLastRow() > 1) wn.getRange(2, 1, wn.getLastRow() - 1, W_HEAD.length).clearContent();
    if (scope === 'all') {
      const vsh = ss.getSheetByName(VOTES);
      if (vsh && vsh.getLastRow() > 1) vsh.getRange(2, 1, vsh.getLastRow() - 1, V_HEAD.length).clearContent();
      const r = ss.getSheetByName(SHEET);
      if (r.getLastRow() > 1) r.getRange(2, 1, r.getLastRow() - 1, HEADERS.length).clearContent();
    }
    SpreadsheetApp.flush(); memoClear_(); cacheDrop_();
    return drawState_();
  } finally { lock.releaseLock(); }
}

/* ------------------------------------------------------------------ */
/* JSON API for pages hosted outside Google (UoC website / GitHub Pages) */
/* ------------------------------------------------------------------ */
/** Form settings for the registration page (cached 15 s: every phone asks for it). */
function apiConfig() { return cached_('apiConfig', 15, apiConfigBuild_); }
function apiConfigBuild_() {
  const s = settings_();
  return {
    open: isOpen_(s),
    staffIdRequired: yes_(s['Staff ID required'], 'YES'),
    phoneRequired: yes_(s['Phone number required'], 'YES'),
    orgs: ORGS,
    departments: formDepartments_(s),
    demo: yes_(s['Demo label'], 'NO'),
    votingOpen: yes_(s['Voting open'], 'NO'),
    guestOpen: false, showTable: showTable_(s),
    emailRequired: yes_(s['Staff email required'], 'YES'),
    emailDomains: domList_(s['Staff email domains']), emailBlocked: domList_(s['Blocked email domains']),
    resetAt: String(s['Data reset at'] || ''),
    askEmail: askEmail_(s),
    allowList: staffList_().size,
    voteFrom: /ALL STAFF ONLY/i.test(String(s['Vote from'] || '')) ? 'ALL' : 'NOM'
  };
}
/** Ask for email on the form: when Settings "Ask staff email" = YES, or the uploaded RSVP list matches people by email (no staff IDs on it). */
function askEmail_(s) {
  if (yes_(s['Ask staff email'], 'NO')) return true;
  const sl = staffList_(); return sl.size > 0 && sl.emails.size > 0 && sl.ids.size === 0;
}
/** Staff: save the allowed list (RSVP / HR). rows = [{sid, name, dept, email}]; an empty list turns the check off. */
function apiSaveStaffList(pin, rows) {
  apiCheckPin(pin);
  rows = Array.isArray(rows) ? rows.slice(0, 6000) : [];
  const lock = lockOrFail_();
  try {
    const sh = ss_().getSheetByName(STAFFLIST);
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, SL_HEAD.length).clearContent();
    sh.getRange(1, 1, 1, SL_HEAD.length).setValues([SL_HEAD]).setFontWeight('bold');
    const vals = rows.map(r => [idKey_(r.sid), clean_(r.name), '', clean_(r.dept), '', String(r.email || '').trim().toLowerCase()]).filter(r => r[0] || r[1] || r[5]);
    if (vals.length) sh.getRange(2, 1, vals.length, SL_HEAD.length).setNumberFormat('@').setValues(vals);
    SpreadsheetApp.flush(); memoClear_(); cacheDrop_();
    const sl = staffList_();
    return { count: sl.size, ids: sl.ids.size, emails: sl.emails.size, names: sl.names.size };
  } finally { lock.releaseLock(); }
}

/** Staff: the Jotform RSVP link (read-only API key, form, EU flag) shared by every dashboard laptop.
 *  Kept in Script Properties, never in the sheet; only returned to someone with the staff PIN. */
function apiJotform(pin) {
  apiCheckPin(pin);
  try { const v = PropertiesService.getScriptProperties().getProperty('JOTFORM_RSVP'); const o = v ? JSON.parse(v) : {}; return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
}
function apiSaveJotform(pin, o) {
  apiCheckPin(pin);
  o = o || {};
  const keep = { key: String(o.key || '').trim().slice(0, 100), formId: String(o.formId || '').replace(/\D/g, '').slice(0, 30), eu: !!o.eu,
    title: clean_(o.title || '').slice(0, 200), at: new Date().toISOString() };
  PropertiesService.getScriptProperties().setProperty('JOTFORM_RSVP', JSON.stringify(keep));
  return keep;
}

/* ------------------------------------------------------------------ */
/* Best Dressed voting: King & Queen of the Night                      */
/* ------------------------------------------------------------------ */
let NOM_CACHE = null;   /* read once per request */
function nominees_() {
  if (NOM_CACHE) return NOM_CACHE;
  const ns = ss_().getSheetByName(NOMINEES);
  return NOM_CACHE = ns.getLastRow() > 1 ? ns.getRange(2, 1, ns.getLastRow() - 1, N_HEAD.length).getValues()
    .filter(x => String(x[0]).trim() && String(x[2]).trim() && CATS.indexOf(String(x[1]).trim().toUpperCase()) >= 0)
    .map(x => ({ id: String(x[0]).trim(), cat: String(x[1]).trim().toUpperCase(), name: String(x[2]).trim(), staffId: String(x[3] || '').trim(), dept: String(x[4] || '').trim(), org: String(x[5] || '').trim() })) : [];
}
/* Votes are saved WITHOUT the script lock (build 178, so 500 phones can vote the moment voting opens),
   so the same person could in a rare race leave two rows for one award: only their FIRST row per award counts, everywhere. */
function votes_() {
  const vs = ss_().getSheetByName(VOTES);
  const all = vs.getLastRow() > 1 ? vs.getRange(2, 1, vs.getLastRow() - 1, V_HEAD.length).getValues().filter(x => String(x[1]).trim()) : [];
  const seen = new Set();
  return all.filter(x => { const k = idKey_(x[1]) + '|' + x[3]; if (seen.has(k)) return false; seen.add(k); return true; });
}
function voteMode_(s) { const v = String(s['Voter check'] || '').toUpperCase(); return /OPEN/.test(v) ? 'OPEN' : /SAME|AUTO/.test(v) ? 'AUTO' : /PHONE/.test(v) ? 'FULL' : 'STAFFID'; }
function awardLabels_(s) {
  return { QUEEN: String(s['Queen award name'] || 'Queen of the Night').trim(), KING: String(s['King award name'] || 'King of the Night').trim() };
}

/** Public: what the voting page needs (no vote counts). Cached 15 s. */
function apiVoteConfig() { return cached_('apiVoteConfig', 15, apiVoteConfigBuild_); }
function apiVoteConfigBuild_() {
  const s = settings_();
  return { open: yes_(s['Voting open'], 'NO'), check: voteMode_(s), guestsVote: false, labels: awardLabels_(s), nominees: [], allStaff: true };
}
/* a short code for each staff member on the voting list (the staff ID itself is not shown to voters) */
function cid_(sid) {
  let h = 2166136261; const t = 'ghg|' + idKey_(sid);
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return 'c' + h.toString(36);
}
/** Registration photos of the nominees, as small pictures (by nominee id). */
function staffThumbs_() {
  const out = {}, noms = nominees_();
  const ph = staffPhotos_(noms.map(n => n.staffId));
  /* build 207: the voting list carries the small picture (thumb, else the normal photo), never the HD copy, so the
     list stays light on phones; a data:image check keeps a bad cell from showing as a broken picture */
  const ok = v => String(v || '').indexOf('data:image/') === 0;
  noms.forEach(n => { const p = ph[idKey_(n.staffId)]; if (!p) return; const t = ok(p.thumb) ? p.thumb : ok(p.small) ? p.small : (ok(p.photo) && p.photo.length <= 60000) ? p.photo : ''; if (t) out[n.id] = t; });
  return out;
}
/** Thumbnails of the nominees (small pictures for the voting page). */
function thumbs_() {
  const out = staffThumbs_();
  const sh = ss_().getSheetByName(PHOTOS);
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, PH_HEAD.length).getValues().forEach(x => {
    const t = String(x[4] || '').indexOf('data:image/') === 0 ? String(x[4]) : (String(x[2] || '').indexOf('data:image/') === 0 ? String(x[2]) : '')   /* no thumb: the photo itself (at most 49 000 characters), never no picture */;
    if (t) out[String(x[0]).trim()] = t; });
  return out;
}
/** Who can be voted for in one award: the nominees picked at the counter, or (if there are none) everyone registered. */
/** Who staff vote for: every registered staff member (default), or only the counter nominees when Settings "Vote from" = Nominees. */
/* Best Dress: once the committee adds nominees (with photos), staff vote only for them; "ALL STAFF ONLY" keeps the whole staff list */
function nomMode_() { return !/ALL STAFF ONLY/i.test(String(settings_()['Vote from'] || '')); }   /* staff vote only for the nominees the committee added */
/** Staff: who staff vote for. mode = 'NOMINEES' or 'ALL STAFF ONLY'. */
function apiSetVoteFrom(pin, mode) { apiCheckPin(pin); setSetting_('Vote from', /ALL/i.test(String(mode)) ? 'ALL STAFF ONLY' : 'NOMINEES'); SpreadsheetApp.flush(); return { voteFrom: nomMode_() ? 'NOMINEES' : 'ALL STAFF', nominees: nominees_().length }; }
function pool_(cat, exceptSid) {
  if (!nomMode_()) return candidates_(exceptSid);
  const noms = nominees_();
  const reg = {}; rows_(ss_().getSheetByName(SHEET)).forEach(x => { if (idKey_(x[C.SID])) reg[idKey_(x[C.SID])] = x; });
  return noms.filter(n => n.cat === cat).map(n => { const r = reg[idKey_(n.staffId)];
    return { id: n.id, cat: n.cat, name: n.name || (r ? String(r[C.NAME]).trim() : ''), dept: n.dept || (r ? String(r[C.DEPT] || '') : '') || '', org: (r ? String(r[C.ORG] || '') : n.org) || '', sid: idKey_(n.staffId) }; });
}
/** Everyone registered (with a staff ID) can be voted for, listed by department. */
/* a person's vote key: their staff ID, or (rows typed into the sheet without one) their lucky number */
function pkey_(x) { return idKey_(x[C.SID]) || (Number(x[C.NO]) ? idKey_('NO' + Number(x[C.NO])) : ''); }
function candidates_(exceptSid) {
  const me = idKey_(exceptSid || '');
  return rows_(ss_().getSheetByName(SHEET)).filter(x => String(x[C.NAME]).trim() !== '' && pkey_(x) && (!me || pkey_(x) !== me))
    .map(x => ({ id: cid_(pkey_(x)), name: String(x[C.NAME]).trim(), dept: String(x[C.DEPT] || '').trim() || 'Other', org: String(x[C.ORG] || '').trim(), sid: idKey_(x[C.SID]), gender: gender_(x[C.GENDER]) }));
}

/* SECURITY (2026-12-21): voting by lucky number removed: anyone could vote for others by trying numbers 1, 2, 3… */
/* King list = men, Queen list = women: from the gender column, else the name (bin / binti, a/l / a/p, s/o / d/o, titles, common first names); unknown names appear in both */
const MALE_N_ = ['muhammad','mohd','mohamad','mohammad','mohamed','muhamad','muhd','mohd.','ahmad','abdul','abd','abdullah','amir','amirul','hafiz','haziq','faris','hakim','hafizuddin','iskandar','ismail','ibrahim','yusof','yusuf','zulkifli','zul','azman','azlan','khairul','syed','shahrul','shahril','faizal','firdaus','arif','arjun','ravi','kumar','raj','rajesh','suresh','ganesh','john','james','david','michael','daniel','peter','paul','mark','kevin','jason','ryan','adam','alex','kenji','lucas','muhammed','mustafa','hassan','hussein','omar','ali','aiman','danial','irfan','izzat','luqman','nabil','rizal','rosli','razak'];
const FEMALE_N_ = ['nur','nurul','siti','noor','nor','norhayati','puteri','sharifah','aisyah','aishah','fatimah','fatima','zahra','nadia','nabila','farah','aina','ain','amira','amirah','hidayah','izzati','syafiqah','syazwani','zulaikha','maria','mary','sarah','sofia','sophia','grace','elena','anna','emily','jessica','jennifer','michelle','priya','devi','lakshmi','kavitha','mei','ling','hui','emma','olivia','chloe','rachel','nancy','linda','susan','rosnah','rohani','salmah','hasnah','zaleha','norazlina','nik nur'];
function genderOf_(name, col) {
  const g = gender_(col); if (g) return g;
  const n = ' ' + String(name || '').toLowerCase().replace(/[.,()]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  if (/ (binti|bt|bte|binte|bintu) /.test(n) || / (a\/p|d\/o|ap) /.test(n) || /^ (puan|pn|cik|ms|mrs|miss|madam|mdm|datin|puteri|sharifah) /.test(n)) return 'Female';
  if (/ (bin|b|ibni) /.test(n) || / (a\/l|s\/o|al) /.test(n) || /^ (encik|en|mr|tuan|sir|datuk|dato|syed|tengku) /.test(n)) return 'Male';
  const words = n.trim().split(' ').filter(w => !/^(dr|prof|ir|ts|hj|haji|hjh|hajah|assoc|ap)$/.test(w)), first = words[0] || '';
  if (FEMALE_N_.indexOf(first) >= 0) return 'Female';
  if (MALE_N_.indexOf(first) >= 0) return 'Male';
  if (/^(hjh|hajah)$/.test(n.trim().split(' ')[0])) return 'Female';
  const f = words.some(w => FEMALE_N_.indexOf(w) >= 0), m = words.some(w => MALE_N_.indexOf(w) >= 0);
  return f && !m ? 'Female' : m && !f ? 'Male' : '';
}
/** Public: the voting list (King = men, Queen = women) and, when a lucky number is given, whether that person has voted. */
/* LOAD (build 206): everyone opens the voting page the moment voting opens. The pick list (names and nominee photos)
   is the same for every phone, so it is built once and kept in the script cache for 20 s (dropped at once when settings,
   nominees or photos change); each phone then only looks up whether it has voted. */
function apiVoteList(form) {
  const s = settings_(), labels = awardLabels_(s);
  if (!yes_(s['Voting open'], 'NO')) return { open: false, labels: labels };
  let out = bigCached_('voteListBase', 20, voteListBuild_);
  /* 2026-12-19: the phone already has this list (photos and all): answer with a short "same" instead of sending it again */
  if (!out.sig) out.sig = hash_(JSON.stringify([out.kings, out.queens, out.nominees || false]));
  if (form && form.sig && String(form.sig) === out.sig) out = { open: true, labels: out.labels, nominees: out.nominees, same: true, sig: out.sig };
  if (form && form.deviceId) {   /* scan-and-vote: has this phone voted already? */
    /* 2026-12-19: one small index (phone → staff, staff → awards voted) shared by every phone for 10 s, instead of
       reading the whole registration and votes sheets on each phone's call */
    try { const dev = String(form.deviceId || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 64);
      if (dev) { const ix = cached_('voteIdx', 10, voterIndex_), who = ix.dev[dev] || [idKey_('PHONE' + dev), ''], vd = ix.voted[who[0]] || '';
        out.me = { name: who[1], voted: { KING: vd.indexOf('K') >= 0, QUEEN: vd.indexOf('Q') >= 0 } }; } } catch (e) {}
  }
  return out;
}
function voterIndex_() {
  const dev = {}, voted = {};
  rows_(ss_().getSheetByName(SHEET)).forEach(x => { const d = String(x[C.DEV] || ''); if (d && String(x[C.NAME]).trim() && pkey_(x) && !dev[d]) dev[d] = [pkey_(x), String(x[C.NAME])]; });
  votes_().forEach(v => { const k = idKey_(v[1]); if (!k) return; const c = v[3] === 'KING' ? 'K' : v[3] === 'QUEEN' ? 'Q' : ''; if (c && (voted[k] || '').indexOf(c) < 0) voted[k] = (voted[k] || '') + c; });
  return { dev: dev, voted: voted };
}
function voteListBuild_() {
  const s = settings_(), labels = awardLabels_(s);
  const regs = rows_(ss_().getSheetByName(SHEET)).filter(x => String(x[C.NAME]).trim() && pkey_(x));
  /* PRIVACY (2026-12-21): the public list carries no staff ID (in email mode it is the work email) */
  const list = regs.map(x => ({ id: cid_(pkey_(x)), name: String(x[C.NAME]).trim(), dept: String(x[C.DEPT] || '').trim() || 'Other', g: genderOf_(x[C.NAME], x[C.GENDER]) }))
    .sort((a, b) => a.name.localeCompare(b.name));
  let out = { open: true, labels: labels, kings: list.filter(p => p.g !== 'Female'), queens: list.filter(p => p.g !== 'Male') };
  if (nomMode_()) {   /* nominees chosen by the committee, with their photos */
    const th = thumbs_(), one = cat => pool_(cat, '').slice(0, 40).map(n => ({ id: n.id, name: n.name, dept: n.dept || '', photo: th[n.id] || '' }));
    out = { open: true, labels: labels, nominees: true, kings: one('KING'), queens: one('QUEEN') };
  }
  out.sig = hash_(JSON.stringify([out.kings, out.queens, out.nominees || false]));   /* cached with the list */
  return out;
}
/* Scan-and-vote (2026-12-10, committee's choice): no lucky number, the phone is the voter. The phone used to register
   counts as that staff member (registration column DEV); any other phone votes once as itself. */
function voterByDevice_(raw) {
  const dev = String(raw || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 64);
  if (!dev) throw new Error('Please allow this page to save on your phone (turn off private browsing), then try again.');
  const r = rows_(ss_().getSheetByName(SHEET)).find(x => String(x[C.DEV] || '') === dev && String(x[C.NAME]).trim() && pkey_(x));
  return r ? { sid: pkey_(r), name: String(r[C.NAME]) } : { sid: idKey_('PHONE' + dev), name: '', open: true };
}
function voter_(form) {
  if (form && !form.staffId && form.deviceId) return voterByDevice_(form.deviceId);
  const mode = voteMode_(settings_());
  if (mode === 'OPEN') {
    const dev = String((form && form.deviceId) || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 64);
    if (!dev) throw new Error('Please allow this page to save on your phone (turn off private browsing), then try again.');
    return { sid: idKey_('PHONE' + dev), name: 'Guest', open: true };
  }
  const raw = String((form && form.staffId) || '').trim();
  if (raw && !/[A-Za-z]/.test(raw) && raw.replace(/\D/g, '').length >= 9) throw new Error('Please vote with your staff ID.');
  if (false) {
    const pk = phoneKey_(raw);
    const g = rows_(ss_().getSheetByName(SHEET)).find(x => phoneKey_(x[C.PHONE]) === pk && String(x[C.NAME]).trim());
    if (!g) throw new Error('This phone number hasn’t registered for the gala. Please register first, then vote.');
    if (idKey_(g[C.SID])) throw new Error('Staff, please vote with your staff ID.');
    if (!yes_(settings_()['Guests can vote'], 'YES')) throw new Error('King & Queen voting is for staff only. Thank you for joining us tonight!');
    return { sid: idKey_('GUEST' + pk), name: String(g[C.NAME]) };
  }
  const sid = idKey_(raw), last4 = String((form && form.phone4) || '').replace(/\D/g, '');
  if (!sid) throw new Error('Please enter your staff ID.');
  const r = rows_(ss_().getSheetByName(SHEET)).find(x => idKey_(x[C.SID]) === sid && String(x[C.NAME]).trim());
  if (!r) throw new Error('This staff ID hasn’t registered for the gala. Please register first, then vote.');
  const ph = phoneKey_(r[C.PHONE]);
  if (mode === 'FULL' && ph && ph.slice(-4) !== last4) throw new Error('The last 4 digits of your phone number don’t match your registration.');
  /* AUTO: staff ID is enough on the phone used to register; on any other phone, also the last 4 digits of the registered phone number */
  if (mode === 'AUTO' && ph) {
    const dev = String((form && form.deviceId) || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 64);
    if (!(dev && String(r[C.DEV] || '') === dev)) {
      if (!last4) throw new Error('This isn’t the phone you registered with. Please also enter the last 4 digits of your registered phone number.');
      if (ph.slice(-4) !== last4) throw new Error('The last 4 digits of your phone number don’t match your registration.');
    }
  }
  return { sid: sid, name: String(r[C.NAME]) };
}
function apiVoteCheck(form) {
  const v = voter_(form);
  const mine = votes_().filter(x => idKey_(x[1]) === v.sid);
  const voted = { QUEEN: mine.some(x => x[3] === 'QUEEN'), KING: mine.some(x => x[3] === 'KING') };
  if (nomMode_()) {
    /* nominee mode: the photographed nominees for each award, with a small photo */
    const th = thumbs_(), noms = [];
    CATS.forEach(cat => pool_(cat, '').forEach(c => noms.push({ id: c.id, cat: cat, name: c.name, dept: c.dept, org: c.org, photo: th[c.id] || '' })));
    return { name: v.name, voted: voted, nomineeMode: true, nominees: noms };
  }
  const list = candidates_(v.open ? '' : v.sid).map(c => ({ id: c.id, name: c.name, dept: c.dept, org: c.org }))
    .sort((a, b) => a.dept.localeCompare(b.dept) || a.name.localeCompare(b.name));
  return { name: v.name, voted: voted, candidates: list };
}

/** Public: cast votes. One vote per staff ID per award, and one voter per phone. */
function apiVote(form) {
  form = form || {};
  const s = settings_();
  if (!yes_(s['Voting open'], 'NO')) throw new Error('Voting is closed.');
  const v = voter_(form);
  const device = String(form.deviceId || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 64);
  /* LOAD (everyone votes the moment voting opens): who can be chosen, per award, {id: name}, kept in the script cache
     for 30 s (dropped at once when nominees or settings are saved) instead of reading two sheets on every vote */
  const buildPool = () => {
    const nomMode = nomMode_(), all = nomMode ? null : candidates_(''), out = {};
    CATS.forEach(cat => { out[cat] = {}; (nomMode ? pool_(cat, '') : all).forEach(x => { out[cat][x.id] = x.name; }); });
    return out;
  };
  const missing = p => CATS.some(cat => { const k = String(form[cat.toLowerCase()] || '').trim(); return k && (p[cat] || {})[k] === undefined; });
  let pool = cached_('votePool', 30, buildPool);
  /* someone just added (cache older than them): read the sheets once more before refusing */
  if (missing(pool)) { pool = buildPool(); try { CacheService.getScriptCache().put('votePool', JSON.stringify(pool), 30); } catch (e) {} }
  const picked = {};
  CATS.forEach(cat => {
    const pick = String(form[cat.toLowerCase()] || '').trim(); if (!pick) return;
    const name = (pool[cat] || {})[pick]; if (name === undefined) throw new Error('That person can’t be chosen. Please reload the page and choose again.');
    picked[cat] = { id: pick, name: name };
  });
  /* no lock: appendRow is atomic, and votes_() keeps only each person's first vote per award */
  {
    const vs = ss_().getSheetByName(VOTES), all = votes_();
    if (v.open && !all.some(x => idKey_(x[1]) === v.sid)) openVoteCap_(all);
    if (device && !v.open) { const other = all.find(x => String(x[6]) === device && idKey_(x[1]) !== v.sid); if (other) throw new Error('This phone has already been used to vote by someone else. Each person votes on their own phone.'); }
    const rows = []; const done = {};
    CATS.forEach(cat => {
      const n = picked[cat]; if (!n) return;
      if (all.some(x => idKey_(x[1]) === v.sid && x[3] === cat)) { done[cat] = 'already'; return; }
      rows.push([new Date(), v.sid, safeText_(v.name) || '(phone vote)', cat, n.id, safeText_(n.name), device]); done[cat] = 'ok';
    });
    if (!rows.length && !Object.keys(done).length) throw new Error('Please choose who you’re voting for.');
    const hadVoted = all.some(x => idKey_(x[1]) === v.sid);
    if (!hadVoted && CATS.some(c => !String(form[c.toLowerCase()] || '').trim())) throw new Error('Please choose one King and one Queen, then send your vote.');
    /* appendRow (not "last row + 1"): two phones saving at the same moment never overwrite each other */
    if (rows.length) {
      /* 2026-12-21: wait (up to 10 s) for a Worker sync writing a batch of votes, so the two never write the same rows */
      const lk = LockService.getScriptLock(), got = lk.tryLock(10000);
      try { rows.forEach(r => vs.appendRow(r)); SpreadsheetApp.flush(); } finally { if (got) lk.releaseLock(); }
    }
    return { name: v.name, result: done };
  }
}

/* SECURITY (2026-12-21): a phone that did not register votes as itself. So a script can't vote again and again with
   made-up phones, those votes are capped at the people who can only vote that way (registered at the desk) plus a margin
   (changed phone, cleared browser); the dashboard shows how many there are. */
function openVoteCap_(all) {
  const regs = rows_(ss_().getSheetByName(SHEET)).filter(x => String(x[C.NAME]).trim() && pkey_(x));
  const desk = regs.filter(x => !String(x[C.DEV] || '').trim()).length;
  const cap = desk + Math.ceil(regs.length * 0.3) + 20;
  const open = new Set(all.map(x => idKey_(x[1])).filter(k => k.indexOf('PHONE') === 0)).size;
  if (open >= cap) throw new Error('Please vote on the phone you registered with. If you registered at the desk, please ask the committee.');
}
/** Staff: full awards state with live counts. */
function awardsState_() {
  const s = settings_(), all = votes_();
  /* nominees = everyone who received at least one vote, per award */
  const people = {}; candidates_('').forEach(c => { people[c.id] = c; });
  const count = {}, noms = [];
  (nomMode_() ? nominees_() : []).forEach(n => { const k = n.cat + '|' + n.id; if (count[k] === undefined){ count[k] = 0; const p = people[n.id] || {}; noms.push({ id: n.id, cat: n.cat, name: p.name || n.name, staffId: p.sid || idKey_(n.staffId), dept: p.dept || n.dept, org: p.org || n.org || '' }); } });
  all.forEach(x => { const k = x[3] + '|' + x[4]; if (count[k] === undefined) { count[k] = 0; const p = people[x[4]] || {}; noms.push({ id: String(x[4]), cat: String(x[3]), name: p.name || String(x[5]), staffId: p.sid || '', dept: p.dept || '', org: p.org || '' }); } count[k]++; });
  const voters = new Set(all.map(x => idKey_(x[1])));
  return {
    open: yes_(s['Voting open'], 'NO'), check: voteMode_(s), labels: awardLabels_(s), music: String(s['Awards music'] || '').trim(),
    finalMusic: String(s['Finalists music'] || '').trim(), bgMusic: String(s['Awards background music'] || '').trim(),
    guestsVote: false,
    finalists: Math.max(0, Math.min(20, parseInt(s['Finalists on stage'], 10) || 0)) || (String(s['Finalists on stage']).trim() === '0' ? 0 : 3),
    voters: voters.size, totalVotes: all.length,
    openVoters: Array.from(voters).filter(k => String(k).indexOf('PHONE') === 0).length, pinBad: pinBad_(),
    perCat: { QUEEN: all.filter(x => x[3] === 'QUEEN').length, KING: all.filter(x => x[3] === 'KING').length },
    allStaff: true,
    nominees: noms.map(n => ({ id: n.id, cat: n.cat, name: n.name, staffId: n.staffId, dept: n.dept, org: n.org || '', votes: count[n.cat + '|' + n.id] || 0 }))
      .sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name))
  };
}
function apiAwardsState(pin) { apiCheckPin(pin); return awardsState_(); }
/** Staff: registration switches (used by the dashboard settings). */
function apiRegSettings(pin) {
  apiCheckPin(pin); const s = settings_();
  const t = tableSettings_(s);
  const regRows = rows_(ss_().getSheetByName(SHEET)).filter(x => String(x[C.NAME]).trim() !== '');
  const deptCounts = {}; regRows.forEach(x => { const d = String(x[C.DEPT] || 'Other'); deptCounts[d] = (deptCounts[d] || 0) + 1; });
  return { open: isOpen_(s), staffIdRequired: yes_(s['Staff ID required'], 'YES'), guestOpen: false, departments: formDepartments_(s), deptCounts: deptCounts, deptTables: t.raw, staffList: staffList_().size, prefixes: prefixes_(s).join(', '),
    seats: t.seats, tables: t.count, reserved: t.reserved.join(', '), committee: t.committee, showTable: showTable_(s), tableList: tablesSummary_(), vips: vips_(),
    emailRequired: yes_(s['Staff email required'], 'YES'), emailDomains: domList_(s['Staff email domains']).join(', '), emailBlocked: domList_(s['Blocked email domains']).join(', ') };
}
function apiSaveRegSettings(pin, o) {
  apiCheckPin(pin); o = o || {};
  if (o.open !== undefined) setSetting_('Registration open', o.open ? 'YES' : 'NO');
  if (o.staffIdRequired !== undefined) setSetting_('Staff ID required', o.staffIdRequired ? 'YES' : 'NO');   /* YES = Staff ID, NO = work email */
  if (o.seats !== undefined) setSetting_('Seats per table', Math.max(1, Math.min(50, parseInt(o.seats, 10) || 10)));
  if (o.tables !== undefined) setSetting_('Number of tables', Math.max(0, Math.min(500, parseInt(o.tables, 10) || 0)));
  if (o.reserved !== undefined) {   /* only real table numbers (1 … number of tables) */
    const n = o.tables !== undefined ? (parseInt(o.tables, 10) || 0) : (parseInt(settings_()['Number of tables'], 10) || 0);
    setSetting_('Reserved tables', String(o.reserved || '').split(/[^0-9]+/).map(x => parseInt(x, 10)).filter(x => x > 0 && x <= 500 && (!n || x <= n)).slice(0, 100).join(', '));
  }
  if (o.showTable !== undefined) setSetting_('Show table number', o.showTable ? 'YES' : 'NO');
  if (o.deptTables !== undefined) {
    const out = {}; Object.keys(o.deptTables || {}).slice(0, 200).forEach(d => {
      const ns = String(o.deptTables[d] || '').split(/[^0-9]+/).map(x => parseInt(x, 10)).filter(x => x > 0 && x <= 500);
      if (ns.length) out[clean_(d)] = ns; });
    setSetting_('Department tables', JSON.stringify(out));
    const lock = lockOrFail_(); try { moveVeg_(tableSettings_(settings_())); } finally { lock.releaseLock(); }   /* vegetarian table set or changed */
  }
  if (o.emailRequired !== undefined) setSetting_('Staff email required', o.emailRequired ? 'YES' : 'NO');
  if (o.emailDomains !== undefined) setSetting_('Staff email domains', domList_(o.emailDomains).slice(0, 20).join(', '));
  if (o.emailBlocked !== undefined) setSetting_('Blocked email domains', domList_(o.emailBlocked).slice(0, 20).join(', '));
  if (o.departments !== undefined) setSetting_('Departments', (Array.isArray(o.departments) ? o.departments : String(o.departments || '').split(/[;\n]/)).map(x => clean_(x).slice(0, 160)).filter(Boolean).slice(0, 200).join('\n'));   /* empty = built-in list */
  if (o.prefixes !== undefined) setSetting_('Allowed staff ID prefixes', String(o.prefixes || '').toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean).slice(0, 20).join(', '));
  SpreadsheetApp.flush();
  return apiRegSettings(pin);
}
/** Staff: everything the dashboard settings need, in one round trip (faster). */
function apiAdminState(pin) {
  apiCheckPin(pin); const s = settings_();
  return { reg: apiRegSettings(pin), draw: drawState_(), awards: awardsState_() };
}
/** Staff: every vote, for the "All votes" download. */
function apiVoteRows(pin) {
  apiCheckPin(pin);
  let tz = 'Asia/Kuala_Lumpur'; try { tz = Session.getScriptTimeZone(); } catch (e) {}
  const fmt = d => { try { return Utilities.formatDate(d, tz, 'd MMM yyyy h:mm a'); } catch (e) { return d.toLocaleString(); } };
  return votes_().map(x => ({ time: x[0] instanceof Date ? fmt(x[0]) : String(x[0]), voterId: String(x[1]).indexOf('PHONE') === 0 ? '(open vote)' : String(x[1]),
    voter: String(x[2]), cat: String(x[3]), nominee: String(x[5]) }));
}

function apiSaveNominees(pin, list) {
  apiCheckPin(pin);
  const rows = (list || []).map(n => [idKey_(n && n.staffId) ? cid_(n.staffId) : (String((n && n.id) || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 20) || Utilities.getUuid().slice(0, 8)),
    CATS.indexOf(String(n && n.cat).toUpperCase()) >= 0 ? String(n.cat).toUpperCase() : '', clean_(n && n.name), idKey_(n && n.staffId), clean_(n && n.dept), clean_(n && n.org)])
    .filter(r => r[1] && r[2]);
  const lock = lockOrFail_();
  try {
    const ns = ss_().getSheetByName(NOMINEES);
    if (ns.getLastRow() > 1) ns.getRange(2, 1, ns.getLastRow() - 1, N_HEAD.length).clearContent();
    if (rows.length) ns.getRange(2, 1, rows.length, N_HEAD.length).setNumberFormat('@').setValues(rows);
    SpreadsheetApp.flush(); NOM_CACHE = null; cacheDrop_();   /* the vote pick list (votePool) is rebuilt at once */
    return awardsState_();
  } finally { lock.releaseLock(); }
}
function apiSetVoting(pin, open) { apiCheckPin(pin); setSetting_('Voting open', open ? 'YES' : 'NO');
  /* 2026-12-19: when voting closes, the time is kept, so a vote the Worker accepted after that is not counted when it arrives */
  if (!open) setSetting_('Voting closed at', new Date().toISOString());
  SpreadsheetApp.flush(); return awardsState_(); }
function apiSaveAwardSettings(pin, o) {
  apiCheckPin(pin); o = o || {};
  const m = String(o.music || '').trim().slice(0, 300);
  const ok = !m || /^https:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\/[^\s"'<>]+$/i.test(m) || /^([\w\-. \/]+|https:\/\/[^\s"'<>]+)\.(mp3|m4a|aac|ogg|wav)(#t=\d+)?$/i.test(m);
  if (!ok) throw new Error('Music must be an MP3 file name (like awards.mp3) or a YouTube link.');
  if (o.queen !== undefined) setSetting_('Queen award name', clean_(o.queen) || 'Queen of the Night');
  if (o.king !== undefined) setSetting_('King award name', clean_(o.king) || 'King of the Night');
  if (o.music !== undefined) setSetting_('Awards music', m);
  if (o.finalMusic !== undefined) {
    const fm = String(o.finalMusic || '').trim().slice(0, 300);
    const okf = !fm || /^https:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\/[^\s"'<>]+$/i.test(fm) || /^([\w\-. \/]+|https:\/\/[^\s"'<>]+)\.(mp3|m4a|aac|ogg|wav)(#t=\d+)?$/i.test(fm);
    if (!okf) throw new Error('Finalists music must be an MP3 file name (like runway.mp3) or a YouTube link.');
    setSetting_('Finalists music', fm);
  }
  if (o.bgMusic !== undefined) {
    const bm = String(o.bgMusic || '').trim().slice(0, 300);
    const okb = !bm || /^https:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\/[^\s"'<>]+$/i.test(bm) || /^([\w\-. \/]+|https:\/\/[^\s"'<>]+)\.(mp3|m4a|aac|ogg|wav)(#t=\d+)?$/i.test(bm);
    if (!okb) throw new Error('Background music must be an MP3 file name (like kingqueen.mp3) or a YouTube link.');
    setSetting_('Awards background music', bm);
  }
  if (o.finalists !== undefined) setSetting_('Finalists on stage', Math.max(0, Math.min(20, parseInt(o.finalists, 10) || 0)));
  if (o.guestsVote !== undefined) setSetting_('Guests can vote', o.guestsVote ? 'YES' : 'NO');
  if (o.check) setSetting_('Voter check', o.check === 'OPEN' ? 'OPEN' : o.check === 'STAFFID' ? 'STAFF ID' : o.check === 'AUTO' ? 'STAFF ID (SAME PHONE)' : 'STAFF ID + PHONE');
  SpreadsheetApp.flush();
  return awardsState_();
}
/* ------------------------------------------------------------------ */
/* Finalist photos for the King & Queen screen (small JPEGs kept in the sheet) */
/* ------------------------------------------------------------------ */
function apiAwardPhotos(pin) {
  apiCheckPin(pin);
  const sh = ss_().getSheetByName(PHOTOS), out = {}, hd = {};
  /* build 216: the list carries the normal photo; "_hd" names the photos that also have a full-resolution copy (fetched one
     at a time by the Best Dress screen with apiAwardPhotoHD, for the LED screen), with a version so a new upload is fetched again */
  if (sh && sh.getLastRow() > 1) {
    const width = Math.min(sh.getLastColumn(), PH_HEAD.length + 1);
    sh.getRange(2, 1, sh.getLastRow() - 1, width).getValues().forEach(x => { const id = String(x[0]).trim();
      if (id && String(x[2]).indexOf('data:image/') === 0) { out[id] = String(x[2]); const h1 = String(x[PH_HEAD.length] || ''); if (h1.indexOf('data:image/') === 0) hd[id] = 'A' + String(x[3]) + ':' + h1.length; } });
  }
  /* nominees and voted-for staff without an award photo: their registration photo */
  const need = {};
  nominees_().forEach(n => { if (!out[n.id] && idKey_(n.staffId)) need[n.id] = idKey_(n.staffId); });
  const people = {}; candidates_('').forEach(c => { people[c.id] = c.sid; });
  votes_().forEach(x => { const id = String(x[4]); if (!out[id] && people[id]) need[id] = people[id]; });
  const ph = staffPhotos_(Object.values(need));
  Object.keys(need).forEach(id => { const p = ph[need[id]]; if (!p || !p.photo) return;
    out[id] = p.photo; });   /* registration photos: already the HD copy when there is one (other screens use this list too) */
  if (Object.keys(hd).length) out._hd = hd;
  return out;
}
/** Staff: the full-resolution photo of one nominee, for the LED screen (build 216). */
function apiAwardPhotoHD(pin, id) {
  apiCheckPin(pin);
  id = String(id || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 40); if (!id) return { photo: '' };
  const sh = ss_().getSheetByName(PHOTOS);
  if (sh && sh.getLastRow() > 1) {
    const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(x => String(x[0]).trim()), i = ids.indexOf(id);
    if (i >= 0) {
      const width = Math.min(sh.getLastColumn(), PH_HEAD.length + HD_COLS);
      const v = sh.getRange(i + 2, 1, 1, width).getValues()[0], full = v.slice(PH_HEAD.length).map(p => String(p || '')).join('');
      return { photo: full.indexOf('data:image/') === 0 ? full : String(v[2] || '') };
    }
  }
  /* no award photo: the registration photo (HD copy when there is one) of the nominee or voted-for staff member */
  let sid = ''; nominees_().forEach(n => { if (n.id === id && idKey_(n.staffId)) sid = idKey_(n.staffId); });
  if (!sid) candidates_('').forEach(c => { if (c.id === id) sid = c.sid; });
  const p = sid ? staffPhotos_([sid])[sid] : null;
  return { photo: p ? p.photo || '' : '' };
}
function apiSaveAwardPhoto(pin, id, name, photo, thumb, hd) {
  apiCheckPin(pin);
  id = String(id || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 40); photo = String(photo || '');
  if (!id) throw new Error('Choose a nominee first.');
  if (photo && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(photo)) throw new Error('That photo can’t be used. Please choose a JPG or PNG picture.');
  if (photo.length > 49000) throw new Error('That photo is too large. Please choose a smaller picture.');
  thumb = String(thumb || ''); if (thumb && (thumb.length > 20000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(thumb))) thumb = '';
  /* build 216: the full-resolution copy (up to 1600 px) is kept too, split over HD1-HD10 like registration photos, for the LED screen */
  hd = photo ? hdOk_(hd) : ''; const parts = []; for (let k = 0; k < HD_COLS; k++) parts.push(hd ? hd.substr(k * HD_PART, HD_PART) : '');
  const lock = lockOrFail_();
  try {
    const sh = ss_().getSheetByName(PHOTOS);
    if (sh.getLastColumn() < PH_HEAD.length + HD_COLS) { const heads = []; for (let k = 1; k <= HD_COLS; k++) heads.push('HD' + k); sh.getRange(1, PH_HEAD.length + 1, 1, HD_COLS).setValues([heads]).setFontWeight('bold'); }
    if (typeof sh.getLastColumn === 'function' && sh.getLastColumn() < PH_HEAD.length) sh.getRange(1, PH_HEAD.length).setValue('Thumb').setFontWeight('bold');
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(x => String(x[0]).trim()) : [];
    const i = ids.indexOf(id);
    if (!photo) { if (i >= 0) sh.deleteRow(i + 2); }
    /* the nominee ID is written as plain text, so Sheets never turns an ID such as 01234567 or 12e45678 into a number (2026-12-16) */
    else { const r = i >= 0 ? i + 2 : sh.getLastRow() + 1, row = [id, clean_(name), photo, new Date(), thumb].concat(parts);
      sh.getRange(r, 1).setNumberFormat('@'); sh.getRange(r, PH_HEAD.length + 1, 1, HD_COLS).setNumberFormat('@'); sh.getRange(r, 1, 1, row.length).setValues([row]); }
    SpreadsheetApp.flush(); try { CacheService.getScriptCache().remove('voteListBase'); } catch (e) {}   /* the voting page shows the new photo at once */
  } finally { lock.releaseLock(); }
  return apiAwardPhotos(pin);
}
/** Counter staff: list of nominees with small photos. */
function apiNominees(pin) {
  apiCheckPin(pin);
  const th = thumbs_(), reg = {};
  rows_(ss_().getSheetByName(SHEET)).forEach(x => { if (idKey_(x[C.SID])) reg[idKey_(x[C.SID])] = x; });
  return nominees_().map(n => { const r = reg[idKey_(n.staffId)];
    /* staffId: the email or staff ID as the person registered it (the sheet keeps only the key, e.g. ARILCYBERJAYAEDUMY) */
    return { id: n.id, cat: n.cat, name: n.name || (r ? String(r[C.NAME]).trim() : ''), staffId: r ? (String(r[C.EMAIL] || '').trim() || String(r[C.SID] || '').trim()) : n.staffId, dept: n.dept || (r ? String(r[C.DEPT] || '') : ''), org: r ? String(r[C.ORG] || '') : n.org, photo: th[n.id] || '' }; });
}
/** Counter staff: add (or update) a nominee from the registrations, with the photo taken at the counter. */
function apiAddNominee(pin, o) {
  apiCheckPin(pin); o = o || {};
  const cat = String(o.cat || '').toUpperCase(); if (CATS.indexOf(cat) < 0) throw new Error('Choose King or Queen.');
  const sid = idKey_(o.staffId);
  const r = sid ? rows_(ss_().getSheetByName(SHEET)).find(x => idKey_(x[C.SID]) === sid && String(x[C.NAME]).trim()) : null;
  if (sid && !r && !o.manual) throw new Error('That staff ID hasn’t registered yet. Register them first.');
  const name = clean_(o.name) && o.manual ? clean_(o.name) : r ? String(r[C.NAME]).trim() : clean_(o.name); if (!name) throw new Error('Type the nominee’s name.');
  const id = sid ? cid_(sid) : Utilities.getUuid().slice(0, 8);
  const lock = lockOrFail_();
  try {
    const ns = ss_().getSheetByName(NOMINEES);
    if (typeof ns.getLastColumn === 'function' && ns.getLastColumn() < N_HEAD.length) ns.getRange(1, N_HEAD.length).setValue('Organisation').setFontWeight('bold');
    const all = ns.getLastRow() > 1 ? ns.getRange(2, 1, ns.getLastRow() - 1, N_HEAD.length).getValues() : [];
    const i = all.findIndex(x => String(x[0]).trim() === id && String(x[1]).trim().toUpperCase() === cat);
    const row = [id, cat, name, sid, (o.manual && clean_(o.dept)) || (r ? String(r[C.DEPT] || '') : clean_(o.dept)), r ? String(r[C.ORG] || '') : (clean_(o.org) || (typeof orgFromSid_ === 'function' ? orgFromSid_(sid) : ''))];
    if (i >= 0) ns.getRange(i + 2, 1, 1, N_HEAD.length).setNumberFormat('@').setValues([row]);
    else ns.getRange(ns.getLastRow() + 1, 1, 1, N_HEAD.length).setNumberFormat('@').setValues([row]);
    SpreadsheetApp.flush(); NOM_CACHE = null; cacheDrop_();   /* the vote pick list (votePool) is rebuilt at once */
  } finally { lock.releaseLock(); }
  if (o.photo) apiSaveAwardPhoto(pin, id, name, o.photo, o.thumb, o.hd);
  return apiNominees(pin);
}
function apiRemoveNominee(pin, id, cat) {
  apiCheckPin(pin);
  const lock = lockOrFail_();
  try {
    const ns = ss_().getSheetByName(NOMINEES);
    const all = ns.getLastRow() > 1 ? ns.getRange(2, 1, ns.getLastRow() - 1, N_HEAD.length).getValues() : [];
    for (let i = all.length - 1; i >= 0; i--) if (String(all[i][0]).trim() === String(id) && (!cat || String(all[i][1]).toUpperCase() === String(cat).toUpperCase())) ns.deleteRow(i + 2);
    SpreadsheetApp.flush(); NOM_CACHE = null; cacheDrop_();   /* the vote pick list (votePool) is rebuilt at once */
  } finally { lock.releaseLock(); }
  return apiNominees(pin);
}
/** Staff: clear test data before the real event. Settings, prizes and the staff PIN stay.
 *  Phones used for testing can register and vote again: pages compare 'Data reset at' and forget what they remembered. */
function apiClearData(pin, o) {
  apiCheckPin(pin); o = o || {};
  const lock = lockOrFail_();
  const wipe = (name, width) => { const sh = ss_().getSheetByName(name); if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, Math.max(width || 1, typeof sh.getLastColumn === 'function' ? sh.getLastColumn() : 0)).clearContent(); };
  const done = [];
  try {
    if (o.regs) { wipe(SHEET, HEADERS.length); wipe(STAFF_PH, SP_HEAD.length); done.push('registrations, photos, lucky numbers and tables'); }
    if (o.draw || o.regs) { wipe(WINNERS, W_HEAD.length); done.push('lucky draw winners'); }
    if (o.votes || o.regs) { wipe(VOTES, V_HEAD.length); done.push('King & Queen votes'); }
    if (o.noms) { NOM_CACHE = null; wipe(NOMINEES, N_HEAD.length); wipe(PHOTOS, PH_HEAD.length); done.push('nominees and their photos'); }
    if (o.lsa) { wipe(LSA, LSA_HEAD.length); done.push('Long Service Award recipients'); }
    if (o.vip) { wipe(VIPS, VIP_HEAD.length); done.push('VIP guests'); }
    if (o.closeVoting) setSetting_('Voting open', 'NO');
    setSetting_('Data reset at', new Date().toISOString());
    SpreadsheetApp.flush(); memoClear_(); cacheDrop_();
  } finally { lock.releaseLock(); }
  return { cleared: done, resetAt: String(settings_()['Data reset at'] || '') };
}
function apiResetVotes(pin) {
  apiCheckPin(pin);
  const lock = lockOrFail_();
  try { const vs = ss_().getSheetByName(VOTES); if (vs.getLastRow() > 1) vs.getRange(2, 1, vs.getLastRow() - 1, V_HEAD.length).clearContent(); SpreadsheetApp.flush(); return awardsState_(); }
  finally { lock.releaseLock(); }
}

/* ---------- songs uploaded on the dashboard ----------
 * Kept in their own spreadsheet "Global Harmony Gala Songs" (id in Script Property SONGS_SHEET_ID), so the
 * registration sheet stays light. Sheet "Songs": Name | Version | Size | Type | Cells | Uploaded.
 * Sheet "Song Data": Key (lower-case name|version) | Index | Data (base64, up to SONG_CELL characters per cell,
 * each cell starts with "b" so Sheets never reads it as a formula or number).
 * The pages use an uploaded song exactly like an MP3 file next to index.html on GitHub (same names, same settings). */
const SONG_CELL = 45000, SONG_PART = 40, SONG_MAX = 30 * 1024 * 1024;
const SONG_NAME = /^[\w\-. ()&']{1,80}\.(mp3|m4a|aac|ogg|wav)$/i;
function songBook_() {
  const props = PropertiesService.getScriptProperties();
  let book = null;
  const id = props.getProperty('SONGS_SHEET_ID');
  if (id) { try { book = SpreadsheetApp.openById(id); } catch (e) { book = null; } }
  if (!book) {
    book = SpreadsheetApp.create('Global Harmony Gala Songs');
    props.setProperty('SONGS_SHEET_ID', book.getId());
    const first = book.getSheets()[0].setName('Songs');
    first.getRange(1, 1, 1, 6).setValues([['Name', 'Version', 'Size', 'Type', 'Cells', 'Uploaded']]).setFontWeight('bold');
    const d = book.insertSheet('Song Data');
    d.getRange(1, 1, 1, 3).setValues([['Key', 'Index', 'Data']]).setFontWeight('bold');
    d.getRange('A:A').setNumberFormat('@'); d.getRange('C:C').setNumberFormat('@');
  }
  return { list: book.getSheetByName('Songs'), data: book.getSheetByName('Song Data') };
}
function songRows_(sh) {
  const n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, 6).getValues() : [];
}
/* row numbers (1-based) of one song's data cells, with their index; reads only the Key and Index columns */
function songCells_(data, key) {
  const n = data.getLastRow() - 1; if (n <= 0) return [];
  const kv = data.getRange(2, 1, n, 2).getValues(), out = [];
  for (let i = 0; i < kv.length; i++) if (String(kv[i][0]) === key) out.push({ row: i + 2, idx: Number(kv[i][1]) });
  return out;
}
function songDropRows_(data, rows) {
  rows = rows.slice().sort((a, b) => b - a);
  let i = 0;
  while (i < rows.length) { let j = i; while (j + 1 < rows.length && rows[j + 1] === rows[j] - 1) j++; data.deleteRows(rows[j], j - i + 1); i = j + 1; }
}
/** Public: the uploaded songs [{name, ver, size, type, cells, at}] (no song data). */
function apiSongList() {
  const ss = songBook_();
  return songRows_(ss.list).filter(r => r[0]).map(r => ({ name: String(r[0]), ver: String(r[1]), size: Number(r[2]) || 0, type: String(r[3] || ''),
    cells: Number(r[4]) || 0, at: r[5] instanceof Date ? r[5].toISOString() : String(r[5] || '') }));
}
/** Public: one part of a song (SONG_PART cells joined), as base64 text. */
function apiSongGet(name, ver, part) {
  const key = String(name || '').toLowerCase() + '|' + String(ver || '');
  part = Math.max(0, Number(part) || 0);
  const data = songBook_().data;
  const want = songCells_(data, key).filter(c => c.idx >= part * SONG_PART && c.idx < (part + 1) * SONG_PART).sort((a, b) => a.idx - b.idx);
  if (!want.length) throw new Error('That song is no longer on the server.');
  let out = '', i = 0;
  while (i < want.length) {   /* read each run of neighbouring rows at once */
    let j = i; while (j + 1 < want.length && want[j + 1].row === want[j].row + 1) j++;
    data.getRange(want[i].row, 3, j - i + 1, 1).getValues().forEach(v => { out += String(v[0]).slice(1); });
    i = j + 1;
  }
  return out;
}
/** Staff: upload one part of a song (base64 text of up to SONG_PART * SONG_CELL characters).
 *  The last part checks that every cell arrived, then the song replaces any older song with the same name. */
function apiSongPut(pin, name, ver, part, parts, size, type, b64, totalLen) {
  apiCheckPin(pin);
  name = String(name || '').trim(); ver = String(ver || '').trim(); part = Number(part); parts = Number(parts); size = Number(size) || 0;
  if (!SONG_NAME.test(name)) throw new Error('Song file names may use letters, numbers, spaces and - _ . ( ) & \' and must end in .mp3 (or .m4a, .aac, .ogg, .wav).');
  if (!/^[a-z0-9]{4,20}$/.test(ver) || !(parts >= 1) || !(part >= 0 && part < parts)) throw new Error('Upload error: please try again.');
  if (size > SONG_MAX) throw new Error('That song is larger than 30 MB. Please use a smaller MP3.');
  b64 = String(b64 || '');
  if (!b64 || b64.length > SONG_PART * SONG_CELL || /[^A-Za-z0-9+\/=]/.test(b64)) throw new Error('Upload error: please try again.');
  const key = name.toLowerCase() + '|' + ver, rows = [];
  for (let i = 0; i * SONG_CELL < b64.length; i++) rows.push([key, part * SONG_PART + i, 'b' + b64.slice(i * SONG_CELL, (i + 1) * SONG_CELL)]);
  const lock = lockOrFail_();
  try {
    const ss = songBook_();
    const start = ss.data.getLastRow() + 1;
    ss.data.getRange(start, 1, rows.length, 3).setNumberFormat('@').setValues(rows);
    if (part < parts - 1) return { part: part, saved: rows.length };
    SpreadsheetApp.flush();
    const cells = songCells_(ss.data, key), need = Math.ceil(Number(totalLen) / SONG_CELL);
    if (!(need > 0) || cells.length !== need) { songDropRows_(ss.data, cells.map(c => c.row)); throw new Error('Part of the song did not arrive. Please upload it again.'); }
    /* replace an older song with the same name (any letter case) */
    const list = songRows_(ss.list), lower = name.toLowerCase();
    const olds = [];
    list.forEach((r, i) => { if (String(r[0]).toLowerCase() === lower) olds.push({ row: i + 2, key: lower + '|' + String(r[1]) }); });
    olds.forEach(o => songDropRows_(ss.data, songCells_(ss.data, o.key).map(c => c.row)));
    songDropRows_(ss.list, olds.map(o => o.row));
    ss.list.appendRow([name, ver, size, String(type || 'audio/mpeg'), need, new Date()]);
    ss.list.getRange(ss.list.getLastRow(), 1, 1, 2).setNumberFormat('@').setValues([[name, ver]]);
    return { name: name, ver: ver, size: size, cells: need, replaced: olds.length };
  } finally { lock.releaseLock(); }
}
/** Staff: remove an uploaded song (the GitHub file with that name, if any, is used again). */
function apiSongDelete(pin, name) {
  apiCheckPin(pin);
  const lower = String(name || '').trim().toLowerCase();
  const lock = lockOrFail_();
  try {
    const ss = songBook_(), list = songRows_(ss.list), olds = [];
    list.forEach((r, i) => { if (String(r[0]).toLowerCase() === lower) olds.push({ row: i + 2, key: lower + '|' + String(r[1]) }); });
    olds.forEach(o => songDropRows_(ss.data, songCells_(ss.data, o.key).map(c => c.row)));
    songDropRows_(ss.list, olds.map(o => o.row));
    return { removed: olds.length };
  } finally { lock.releaseLock(); }
}

/* ---------- RSVP list uploaded as a CSV / Excel file, shared by every dashboard laptop ----------
 * Sheet "RSVP Upload": first row = the file's column names, then its rows. Script Property RSVP_FILE = {file, at, stamp, rows, cols}. */
const RSVP_UP = 'RSVP Upload';
/** Staff: the shared RSVP file ({file, at, stamp, head, rows}) or null when none was uploaded. */
function apiRsvpFile(pin) {
  apiCheckPin(pin);
  let meta = null; try { meta = JSON.parse(PropertiesService.getScriptProperties().getProperty('RSVP_FILE') || 'null'); } catch (e) { meta = null; }
  if (!meta) return null;
  const sh = ss_().getSheetByName(RSVP_UP);
  if (!sh || sh.getLastRow() < 1) return null;
  const vals = sh.getRange(1, 1, sh.getLastRow(), Math.max(1, Number(meta.cols) || sh.getLastColumn())).getDisplayValues();
  return { file: meta.file, at: meta.at, stamp: meta.stamp, head: vals[0], rows: vals.slice(1) };
}
/** Staff: share an uploaded RSVP file with every dashboard laptop. o = {file, head:[], rows:[[]]}. */
function apiSaveRsvpFile(pin, o) {
  apiCheckPin(pin);
  o = o || {};
  const head = (Array.isArray(o.head) ? o.head : []).slice(0, 80).map(v => String(v == null ? '' : v).slice(0, 300));
  const rows = (Array.isArray(o.rows) ? o.rows : []).slice(0, 8000).map(r => head.map((_, i) => String(r && r[i] != null ? r[i] : '').slice(0, 2000)));
  if (!head.length || !rows.length) throw new Error('That file has no rows to share.');
  const lock = lockOrFail_();
  try {
    const ss = ss_();
    let sh = ss.getSheetByName(RSVP_UP);
    if (!sh) sh = ss.insertSheet(RSVP_UP);
    sh.clearContents();
    sh.getRange(1, 1, rows.length + 1, head.length).setNumberFormat('@').setValues([head].concat(rows));
    sh.getRange(1, 1, 1, head.length).setFontWeight('bold');
    const meta = { file: String(o.file || 'RSVP list').slice(0, 200), at: new Date().toISOString(), stamp: Utilities.getUuid().slice(0, 8), rows: rows.length, cols: head.length };
    PropertiesService.getScriptProperties().setProperty('RSVP_FILE', JSON.stringify(meta));
    return meta;
  } finally { lock.releaseLock(); }
}

/* ------------------------------------------------------------------ */
/* EDGE QUEUE (2026-12-18): Cloudflare Worker in front of registration */
/* ------------------------------------------------------------------ */
/* When the website's EDGE_URL is set, apiRegister / apiMyReg / apiVote go to a Cloudflare Durable Object that runs THIS
   SAME Code.gs against a copy of the sheets below, one request at a time (so no script lock and no queue on the phone).
   The Worker sends the new rows here every ~2 s through apiEdgeSync, which writes them and returns a fresh copy.
   Turned on only when the Script Property EDGE_KEY holds the Worker's shared key (at least 24 characters). */
const EDGE_SHEETS = [SETTINGS, SHEET, STAFFLIST, SEATS_SHEET, NOMINEES, VOTES, VIPS];
const REG_FMT = ['0', '@', '@', '@', 'dd/mm/yyyy h:mm am/pm', '@', '@', '@', '@', '0', '@', '@'];   /* same formats as apiRegisterRow_ */
function edgeKeyOk_(key) {
  const want = String(PropertiesService.getScriptProperties().getProperty('EDGE_KEY') || '');
  if (want.length < 24 || String(key || '') !== want) throw new Error('Not allowed.');
}
function edgeSnapshot_() {
  const ss = ss_(), sheets = {};
  EDGE_SHEETS.forEach(n => { const sh = ss.getSheetByName(n);
    sheets[n] = sh && sh.getLastRow() > 0 ? sh.getDataRange().getValues().map(r => r.map(v => v instanceof Date ? v.toISOString() : v)) : []; });
  return { at: Date.now(), sheets: sheets };
}
/** Worker only: write the queued registrations, votes and photos, then return a fresh copy of the sheets.
    p = { regs: [{id, row}], votes: [{id, row}], photos: [{id, sid, name, photo, thumb, hd}] }. Safe to send twice. */
function apiEdgeSync(key, p) {
  edgeKeyOk_(key);
  p = p || {};
  const regs = Array.isArray(p.regs) ? p.regs.slice(0, 100) : [], votes = Array.isArray(p.votes) ? p.votes.slice(0, 150) : [],
    photos = Array.isArray(p.photos) ? p.photos.slice(0, 8) : [];
  const res = { regs: [], votes: 0, photos: [] };
  const lock = LockService.getScriptLock();
  /* the copy is also read under the lock, so a copy never misses rows a sync is writing at that moment */
  if (!lock.tryLock(28000)) throw new Error('Busy, try again.');
  try {
    if (regs.length) {
      const r = ss_().getSheetByName(SHEET);
      const all = r.getDataRange().getValues().slice(1), last = all.length + 1;
      const data = all.filter(x => String(x[C.NAME]).trim() !== '');
      const byNo = {}; data.forEach(x => { byNo[Number(x[C.NO])] = x; });
      const ids = new Set(data.map(x => idKey_(x[C.SID])).filter(Boolean));
      const add = [];
      regs.forEach(q => {
        const row = Array.isArray(q && q.row) ? q.row : [], n = Number(row[C.NO]), sid = idKey_(row[C.SID]), have = byNo[n];
        if (!n || !clean_(row[C.NAME])) { res.regs.push({ id: q && q.id, status: 'bad' }); return; }
        if (have && idKey_(have[C.SID]) === sid && nameKey_(have[C.NAME]) === nameKey_(row[C.NAME])) { res.regs.push({ id: q.id, status: 'had' }); return; }
        /* written to the sheet some other way meanwhile (should not happen while every phone uses the Worker) */
        if (have || (sid && ids.has(sid))) { res.regs.push({ id: q.id, status: 'conflict' }); return; }
        const at = new Date(row[C.AT]);
        const v = HEADERS.map((_, i) => i === C.AT ? (isNaN(at.getTime()) ? new Date() : at) : (row[i] == null ? '' : row[i]));
        add.push(v); byNo[n] = v; if (sid) ids.add(sid);
        res.regs.push({ id: q.id, status: 'ok' });
      });
      if (add.length) r.getRange(last + 1, 1, add.length, HEADERS.length).setNumberFormats(add.map(() => REG_FMT)).setValues(add);
    }
    if (votes.length) {
      const vs = ss_().getSheetByName(VOTES), seen = new Set(votes_().map(x => idKey_(x[1]) + '|' + x[3])), add = [];
      /* 2026-12-19: voting is closed: votes the Worker took after the close time are dropped (its copy of the settings lags a few seconds) */
      const st = settings_(), shut = !yes_(st['Voting open'], 'NO') ? new Date(String(st['Voting closed at'] || '')).getTime() : NaN;
      votes.forEach(q => {
        const row = Array.isArray(q && q.row) ? q.row.slice(0, V_HEAD.length) : [];
        const k = idKey_(row[1]) + '|' + row[3];
        if (!idKey_(row[1]) || seen.has(k)) return;   /* only the first vote per person per award counts anyway */
        if (shut > 0 && new Date(row[0]).getTime() > shut) { res.late = (res.late || 0) + 1; return; }
        seen.add(k); const at = new Date(row[0]); row[0] = isNaN(at.getTime()) ? new Date() : at;
        while (row.length < V_HEAD.length) row.push('');
        add.push(row); res.votes++;
      });
      /* SPEED (2026-12-21, Demo load test: one appendRow per vote wrote ~4 votes/s and held the lock for minutes, which
         could hold up the lucky draw): all of this batch in one write. Safe: we hold the script lock, and a vote sent
         straight to Apps Script (only when the Worker can't be reached) waits for the same lock. */
      if (add.length) vs.getRange(vs.getLastRow() + 1, 1, add.length, V_HEAD.length).setValues(add);
    }
    if (photos.length) {
      photos.forEach(q => { let ok = false; try { ok = (q.firstOnly && staffPhotos_([q.sid])[idKey_(q.sid)]) ? true : savePhoto_(q.sid, q.name, q.photo, q.thumb, q.hd); } catch (e) {} res.photos.push({ id: q.id, ok: ok }); });   /* firstOnly: never replaces a photo (2026-12-21) */
      try { CacheService.getScriptCache().remove('voteListBase'); } catch (e) {}
    }
    SpreadsheetApp.flush();
    return { result: res, snapshot: edgeSnapshot_() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * The website version of the pages sends {action, args} here.
 * Because it is called without Google sign-in, phones signed in to several Google
 * accounts no longer see "Sorry, unable to open the file at present".
 * Staff actions still check the staff PIN inside each function.
 */
function doPost(e) {
  const allowed = {
    apiConfig: apiConfig, apiRegister: apiRegister, apiMyReg: apiMyReg, apiCheckPin: apiCheckPin, apiDashboard: apiDashboard,
    apiDrawState: apiDrawState, apiDraw: apiDraw, apiWinnerAction: apiWinnerAction, apiRemoveNumbers: apiRemoveNumbers,
    apiSaveDrawSettings: apiSaveDrawSettings, apiSavePrizes: apiSavePrizes, apiReset: apiReset,
    apiVoteConfig: apiVoteConfig, apiVoteCheck: apiVoteCheck, apiVoteList: apiVoteList, apiSetVoteFrom: apiSetVoteFrom, apiSaveStaffList: apiSaveStaffList, apiVote: apiVote, apiAwardsState: apiAwardsState,
    apiSaveNominees: apiSaveNominees, apiVoteRows: apiVoteRows, apiRegSettings: apiRegSettings, apiSaveRegSettings: apiSaveRegSettings, apiReassignTables: apiReassignTables, apiSetTables: apiSetTables, apiSetMeal: apiSetMeal, apiSaveCommittee: apiSaveCommittee, apiSaveSeats: apiSaveSeats, apiSaveDeptFix: apiSaveDeptFix, apiSaveVips: apiSaveVips, apiSavePrizeMusic: apiSavePrizeMusic, apiOfflineExport: apiOfflineExport, apiImportWinners: apiImportWinners, apiSetMyPhoto: apiSetMyPhoto, apiStaffPhoto: apiStaffPhoto, apiClearData: apiClearData, apiNominees: apiNominees, apiAddNominee: apiAddNominee, apiRemoveNominee: apiRemoveNominee, apiLsaState: apiLsaState, apiLsaPhotos: apiLsaPhotos, apiSaveLsa: apiSaveLsa, apiSaveLsaPhoto: apiSaveLsaPhoto, apiAwardPhotos: apiAwardPhotos, apiAwardPhotoHD: apiAwardPhotoHD, apiSaveAwardPhoto: apiSaveAwardPhoto, apiAdminState: apiAdminState, apiSetVoting: apiSetVoting, apiSaveAwardSettings: apiSaveAwardSettings, apiResetVotes: apiResetVotes,
    apiJotform: apiJotform, apiSaveJotform: apiSaveJotform,
    apiSongList: apiSongList, apiSongGet: apiSongGet, apiSongPut: apiSongPut, apiSongDelete: apiSongDelete,
    apiRsvpFile: apiRsvpFile, apiSaveRsvpFile: apiSaveRsvpFile,
    apiEdgeSync: apiEdgeSync
  };
  let out;
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const fn = allowed[body.action];
    if (!fn) throw new Error('Unknown request.');
    out = { ok: true, result: fn.apply(null, Array.isArray(body.args) ? body.args : []) };
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err).replace(/^Exception:\s*/, '') };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
