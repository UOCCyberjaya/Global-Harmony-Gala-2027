# Speed patch for the Apps Script backend (Code.gs)

**Who this is for:** the committee member who maintains the Google Apps Script behind the gala site.

## Why the site feels slow

Every button on the site talks to the Apps Script web app. Measured from outside, one call takes about 2 seconds, even the tiny "config" call. Almost all of that time is spent inside Apps Script, not on the network and not in the web page.

The cause is in Code.gs: the helper `ss_()` opens the spreadsheet and runs about 25 sheet operations (header checks, missing-sheet checks, settings defaults) every time it is called. It is called from 52 places, and a single request such as `apiConfig` or `apiRegister` ends up running it 3 to 5 times. The Settings sheet and the Staff List sheet are read again on each of those calls too.

The patch below makes each request open the spreadsheet once and read Settings and Staff List once. Nothing else changes. Expect roughly half the time per call, which also shortens the queue when many staff register at the same moment. (Estimate from the code; measure after deploying.)

## Part A: read each sheet once per request (safe, do this)

Apps Script runs every web request in a fresh execution, so the variables below live for one request only, the same way the existing `NOM_CACHE` does.

### 1. Add this block near the top of Code.gs (after the constants)

```js
/* ===== SPEED: read the spreadsheet once per request ===== */
let SS_MEMO = null, SETTINGS_MEMO = null, STAFFLIST_MEMO = null;
function memoClear_() { SETTINGS_MEMO = null; STAFFLIST_MEMO = null; }

function ss_() { if (!SS_MEMO) SS_MEMO = ssBuild_(); return SS_MEMO; }
function settings_() { if (!SETTINGS_MEMO) SETTINGS_MEMO = settingsBuild_(); return Object.assign({}, SETTINGS_MEMO); }
function staffList_() { if (!STAFFLIST_MEMO) STAFFLIST_MEMO = staffListBuild_(); return STAFFLIST_MEMO; }
```

### 2. Rename three existing functions (only the name on the `function` line)

| Find | Change to |
|---|---|
| `function ss_() {` | `function ssBuild_() {` |
| `function settings_() {` | `function settingsBuild_() {` |
| `function staffList_() {` | `function staffListBuild_() {` |

Do not change anything inside those functions and do not change any of the places that call `ss_()`, `settings_()` or `staffList_()`.

### 3. Clear the memo after a write

A request that saves a setting and then reads it back in the same request must see the new value. Add one line in each of these functions:

- In `setSetting_`, add `memoClear_();` as the **last** line of the function (after the `if ... setValue ... else ... appendRow` line).
- In `apiSaveStaffList`, add `memoClear_();` right after `SpreadsheetApp.flush();` (before `const sl = staffList_();`).
- In `apiClearData` and `apiReset`, add `memoClear_();` right after `SpreadsheetApp.flush();`.

That is the whole of Part A.

## Part B (optional): cache the two public calls for 15 seconds

`apiConfig` and `apiVoteConfig` need no PIN and are asked for by every phone that opens the page. Caching them for 15 seconds makes them answer in well under a second. The dashboard already tells staff that the screens pick up changes "within about 20 seconds", so a 15 second delay on a settings change is within what the site promises.

1. Add this helper:

```js
function cached_(key, seconds, build) {
  const c = CacheService.getScriptCache();
  try { const hit = c.get(key); if (hit) return JSON.parse(hit); } catch (e) {}
  const v = build();
  try { c.put(key, JSON.stringify(v), seconds); } catch (e) {}
  return v;
}
function cacheDrop_() { try { CacheService.getScriptCache().removeAll(['apiConfig', 'apiVoteConfig']); } catch (e) {} }
```

2. Rename `function apiConfig() {` to `function apiConfigBuild_() {` and `function apiVoteConfig() {` to `function apiVoteConfigBuild_() {`, then add:

```js
function apiConfig() { return cached_('apiConfig', 15, apiConfigBuild_); }
function apiVoteConfig() { return cached_('apiVoteConfig', 15, apiVoteConfigBuild_); }
```

3. Add `cacheDrop_();` next to every `memoClear_();` you added in Part A, so a saved setting or staff list clears the cache at once.

## Deploy

Changes to Code.gs are not live until a new version is deployed:

1. In the Apps Script editor: **Deploy, Manage deployments**.
2. Click the pencil (Edit) on the active deployment.
3. Version: **New version**. Then **Deploy**.

The web app link stays the same, so nothing on the website needs to change.

## Check it worked

From any computer, time a config call before and after. PowerShell:

```powershell
Measure-Command { Invoke-WebRequest -Uri "<your /exec link>" -Method Post -ContentType "text/plain;charset=utf-8" -Body '{"action":"apiConfig","args":[]}' -UseBasicParsing | Out-Null }
```

Before the patch this took 1.8 to 2.8 seconds on 2 December 2026. Run it three or four times, since the first call after a quiet period is always slower.

## If something goes wrong

Deploy, Manage deployments, Edit, and pick the previous version. The site is back to how it was within a minute.
