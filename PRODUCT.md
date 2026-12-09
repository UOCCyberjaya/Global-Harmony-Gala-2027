# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Staff guests** (about 350–450 expected) of Cyberjaya Education Group Berhad, University of Cyberjaya, Cyberjaya College Central and SMR HR Group. On their own phones they register for the dinner (by QR or link) and get a lucky number and a table. They vote for King & Queen of the Night (Best Dressed) during the evening.
- **Committee members** (IT and organising staff). They work on laptops and phones before and on the night:
  - opening and closing registration and voting;
  - answering "which table?" at the registration desk;
  - checking RSVP and seating;
  - running the lucky draw and the Best Dress show on the LED screen;
  - resetting test data after the rehearsal.
- **The hall audience.** They watch the LED screen: the lucky draw, the King & Queen reveal and the backdrop slides.

## Product Purpose

Run the Global Harmony Gala 2027 annual dinner (Friday 29 January 2027, Mövenpick Hotel & Convention Centre KLIA) from one app. It covers staff registration with lucky numbers and tables, the committee dashboard, seating, the lucky draw, and King & Queen voting with an on-screen reveal. Success means the night runs without a stall: every guest can find their table, draws and reveals land on cue, and no data is lost.

## Positioning

A purpose-built tool for this one event. Registration, seating, lucky draw and Best Dressed voting share one data source and one look, so the committee never moves data between separate tools on the night.

## Operating Context

- Staff register on phones by QR or link. The committee uses the dashboard on laptops (about 1280px) and phones (390px).
- On the night the registration desk searches names under time pressure while a queue waits.
- The LED screen runs the lucky draw and Best Dress slides in full screen, controlled by keyboard or clicker. Music and countdown voice tracks are timed to the animations.
- A rehearsal with test scans happens before the event. Test data is then cleared with the Reset panel.
- An offline copy (`offline.html`, generated) is the fallback if the internet fails at the venue.

## Capabilities and Constraints

- **Stack:**
  - A single-file vanilla HTML/CSS/JS app (`index.html`) served by GitHub Pages.
  - A Google Apps Script backend (`Code.gs`) on Google Sheets.
  - `offline.html` is generated from both and is never edited by hand.
  - No framework and no build step.
- **One-off.** The app is optimised for the January 2027 dinner only; reuse in later years is not a goal.
- **English only** on every screen.
- **Personal data never goes into the repository:**
  - the full staff list;
  - RSVP exports.
- **The LED screen never shows a staff ID or email.** Winners show name and department only.
- **Committee preferences, confirmed:**
  - Registration and voting open/close with one click and no confirm pop-up. The switch flips instantly and an Undo bar appears; the save runs in the background and the switch flips back with a message if it fails.
  - The red "Live" marker on the dashboard stays red.
  - The dashboard banner and top tiles stay as they are.
  - Best Dress stays in the app.
- Tables 3 and 4 are the Committee Table (reserved). Tables 1 and 2 are VIP.

## Brand Commitments

- Event name "Global Harmony Gala 2027", "Annual Dinner 2027", and the motto "United by Diversity, Connected by Excellence".
- The four company logos (Cyberjaya Education Group Berhad, University of Cyberjaya, Cyberjaya College Central, SMR HR Group) appear together.
- "King & Queen of the Night" / "Best Dressed" is the contest, with crowns as its symbol.

## Evidence on Hand

- Live RSVP list (about 319 people at the time of writing), held outside the repo.
- Music tracks in the repo root (`Intro.mp3`, `Countdown.mp3`, `Winner.mp3`, `Runaway.mp3`, `Award*.mp3` and others), plus songs the committee uploads.
- Background art (`art.jpg`, `campus.jpg`) and the logo strip embedded in `index.html`.
- No testimonials, sponsors or attendance figures exist beyond the above; don't invent them.

## Product Principles

1. **The night comes first.** Speed and certainty at the desk and on the LED screen outrank decoration.
2. **Nothing is lost.** Destructive actions are opt-in, show exactly what goes, and offer a backup first.
3. **Instant, and honest.** Clicks respond at once; anything still saving says so, and a failed save is undone and reported.
4. **One look, everywhere.** Registration, dashboard, draw and show share the gala identity.
5. **Works when the venue doesn't.** The offline copy must keep the core flows running.

## Accessibility & Inclusion

- Guests use their own phones in a dim hall, so text stays at least 12px and touch targets stay at least 44px.
- Respect reduced-motion settings on effects.
