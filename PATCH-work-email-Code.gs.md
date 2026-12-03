# Work-email registration patch for the Apps Script backend (Code.gs)

**Who this is for:** the committee member who maintains the Google Apps Script behind the gala site.

## What changes

Build 103 of the website can ask staff for their **work email instead of the Staff ID**. The switch is the existing Settings row **"Staff ID required"**: YES = Staff ID (as now), NO = work email. The dashboard also gets a switch for it (Event Settings, Registration, "Staff register with").

The website is ready. Code.gs needs the small patch below first, because today it rejects anything that does not start with UOC, MG or SMR. Deploy the patch, then flip the switch.

When the switch is on "Work email":

- The registration form shows **Work email** instead of **Staff ID** (name, work email, department, photo). The email must be an official domain (Settings rows "Staff email domains" / "Blocked email domains").
- The email is stored in the **Staff ID** column of the Registrations sheet (and also in the Email column). Everything that uses the Staff ID (photo, "my registration", winner photo on the big screen, nominees, exports) keeps working, because the same value is stored and looked up.
- Staff IDs registered earlier stay as they are. Both kinds can exist in the sheet at the same time.

## Part A: let an email through as the ID (`apiRegisterRow_`)

**Easiest:** the file `Code.gs` in this repo is the complete backend with this patch (Parts A and B) already applied. In the Apps Script editor open Code.gs, Ctrl+A, paste the whole file over it, Save, then Deploy, Manage deployments, Edit, New version. Nothing else to edit. (It does not include the speed patch or the HD-photo patch.)

**Shortcut:** the file `PATCH-work-email-apiRegisterRow.gs.txt` next to this one holds the whole function with all six edits already made. Replace the entire `apiRegisterRow_` function in Code.gs with it, save, then do the **Deploy** step below. Use the six edits only if you prefer to change the lines by hand.

**Status 2026-12-03:** the live server still rejects work emails with "Staff ID must start with UOC, MG or SMR", so this part has not reached the deployed version yet. If the code was already changed in the editor, the missing step is Deploy, Manage deployments, Edit, New version.

Find `function apiRegisterRow_(form) {`. Make these six edits inside it.

### 1. After `const desk = ...` and the PIN check, add two lines

```js
  /* WORK EMAIL: with "Staff ID required" = NO, staff may register with their work email as the ID */
  const rawId = String(form.staffId || '').trim().toLowerCase();
  const emailId = !yes_(s['Staff ID required'], 'YES') && /^[^\s@]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(rawId);
```

### 2. The `name, sid, phone` line

Find:

```js
  const name = clean_(form.name), sid = guest ? '' : idKey_(form.staffId), phone = phoneKey_(form.phone);
```

Change to:

```js
  const name = clean_(form.name), sid = guest ? '' : (emailId ? rawId : idKey_(form.staffId)), phone = phoneKey_(form.phone);
```

### 3. The `org` line

Find:

```js
  const org = guest ? 'Guest' : (orgFromSid_(idKey_(form.staffId), String(form.org || '').trim()) || ORGS.find(o => o === String(form.org || '').trim()) || 'Other');
```

Change to:

```js
  const org = guest ? 'Guest' : emailId ? (ORGS.find(o => o === String(form.org || '').trim()) || 'Other')
    : (orgFromSid_(idKey_(form.staffId), String(form.org || '').trim()) || ORGS.find(o => o === String(form.org || '').trim()) || 'Other');
```

(The form does not ask for the organisation. It sends `org` worked out from the email domain: cyberjaya.edu.my = University of Cyberjaya, smrhrgroup.com = SMR HR Group; anything else is stored as Other.)

### 4. The `email` line

Find:

```js
  const email = guest ? '' : String(form.email || '').trim().toLowerCase();
```

Change to:

```js
  const email = guest ? '' : (emailId ? rawId : String(form.email || '').trim().toLowerCase());
```

The line after it (`emailCheck_`) stays: it is what enforces the official email domains.

### 5. The prefix check

Find:

```js
  if (!guest && sid && pre.length && !pre.some(p => sid.indexOf(p) === 0))
```

Change to:

```js
  if (!guest && !emailId && sid && pre.length && !pre.some(p => sid.indexOf(p) === 0))
```

### 6. Finding the same person again (inside the `try`)

Find:

```js
    const byId = sid ? data.find(x => idKey_(x[C.SID]) === sid) : null;
```

Change to:

```js
    const byId = sid ? data.find(x => idKey_(x[C.SID]) === idKey_(sid)) : null;
```

Optional, for a clearer message: in the line `if (byId) throw new Error('This staff ID has already been registered. ...` you may replace the text with `(emailId ? 'This email' : 'This staff ID') + ' has already been registered. If it’s yours, please go to the registration counter.'`.

Nothing else in the function changes. The duplicate-email check, the RSVP list check (`sl.emails`), the one-phone rule, the lucky number and the table assignment all work as before.

## Part B: the dashboard switch (`apiSaveRegSettings` and `apiRegSettings`)

1. In `function apiSaveRegSettings(pin, o) {`, add one line next to the other `if (o.xxx !== undefined)` lines:

```js
  if (o.staffIdRequired !== undefined) setSetting_('Staff ID required', o.staffIdRequired ? 'YES' : 'NO');
```

2. In `function apiRegSettings(pin) {`, add `staffIdRequired` to the returned object, for example right after `open: isOpen_(s),`:

```js
    staffIdRequired: yes_(s['Staff ID required'], 'YES'),
```

Without Part B the dashboard switch does nothing; the Settings sheet row still works.

## Deploy

1. Apps Script editor: **Deploy, Manage deployments**, pencil (Edit) on the active deployment.
2. Version: **New version**, then **Deploy**. The web app link does not change.

## Switch it on

Either:

- Dashboard, **Event Settings, Registration, "Staff register with": Work email**, or
- Google Sheet, **Settings** tab, row **"Staff ID required"**: set to **NO**.

Phones pick the change up within about 20 seconds (the registration page re-reads its settings on every open).

Check the Settings rows **"Staff email domains"** (for example `cyberjaya.edu.my, *.cyberjaya.edu.my, smrhrgroup.com`) and **"Blocked email domains"** (for example `st.cyberjaya.edu.my` for students). Only those domains can register.

## Switch it back

Set "Staff ID required" to YES (or the dashboard switch to Staff ID). People who registered with an email keep their number, table and photo.

## If something goes wrong

Deploy, Manage deployments, Edit, pick the previous version. Set "Staff ID required" back to YES. The site is back to how it was within a minute.
