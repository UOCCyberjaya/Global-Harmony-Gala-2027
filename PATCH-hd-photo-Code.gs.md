# HD staff photos patch for the Apps Script backend (Code.gs)

**Who this is for:** the committee member who maintains the Google Apps Script behind the gala site.

## Why

A Google Sheets cell holds at most 50 000 characters, so today `savePhoto_` keeps one small copy of each staff photo (about 35 KB, 560 to 720 px). On the LED screen the winner's photo is shown up to 650 px tall, so that copy can look soft.

From build 119 the website sends a second, **HD copy** of the same photo (long side 1280 px, up to about 300 KB) in the field `hd`, from the phone form, the registration desk and the "Add your photo" button. The current Code.gs simply ignores that field. With the patch below the server stores the HD copy split over ten extra cells of the **Staff Photos** sheet and returns it to the lucky draw and best dress screens. Nothing else changes, and photos saved earlier keep working.

## The patch (three edits)

### 1. Replace `savePhoto_` and `staffPhotos_`

Find `function savePhoto_(sid, name, photo, thumb) {` and the `function staffPhotos_(sids) {` right after it. Replace both functions with:

```js
/* HD copy of a staff photo: split over HD_COLS cells after 'Updated At' (a cell holds at most 50 000 characters) */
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
    out[k] = { photo: hd.indexOf('data:image/') === 0 ? hd : String(v[2] || ''), thumb: String(v[3] || '') };
  });
  return out;
}
```

### 2. `apiRegister`: pass the HD copy on

Find, inside `function apiRegister(form) {`:

```js
  if (form && form.photo && r && r.staffId) { try { if (savePhoto_(r.staffId, r.name, form.photo, form.thumb)) r.hasPhoto = true; } catch (e) {} }
```

and change it to:

```js
  if (form && form.photo && r && r.staffId) { try { if (savePhoto_(r.staffId, r.name, form.photo, form.thumb, form.hd)) r.hasPhoto = true; } catch (e) {} }
```

### 3. `apiSetMyPhoto`: the same

Find, inside `function apiSetMyPhoto(form) {`:

```js
  try { savePhoto_(sid, String(x[C.NAME]), form.photo, form.thumb); SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
```

and change it to:

```js
  try { savePhoto_(sid, String(x[C.NAME]), form.photo, form.thumb, form.hd); SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
```

## Deploy

1. Apps Script editor: paste the three edits, save.
2. **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy.** The web app URL stays the same, so the website needs no change.
3. Test: register on a phone with a photo, then open the dashboard → Lucky Draw and draw that person (or check the **Staff Photos** sheet: the row now has HD1… cells filled).

## Notes

- Staff who registered before the patch keep their small photo. If they open their registration link and press **Add your photo** once, the HD copy is stored.
- `apiStaffPhoto` (lucky draw winner) and `apiAwardPhotos` (best dress) both read through `staffPhotos_`, so they get the HD copy automatically. Best dress nominee photos taken at the counter were already stored in HD.
- The HD upload happens after the lucky number is shown, in the background, so registration speed on the night is unchanged. An HD answer is about 300 KB, fetched once per winner by the LED laptop.
