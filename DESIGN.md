---
name: Global Harmony Gala 2027
description: One-night gala app: registration, committee dashboard, lucky draw and the King & Queen show, in indigo night and gold.
colors:
  indigo-night: "#19154A"
  indigo-glow: "#36317A"
  ballroom-gold: "#F2CF73"
  antique-gold: "#C9962E"
  ink-on-gold: "#19154A"
  ivory-ink: "#FBF3DC"
  lilac-mist: "#C7C4EC"
  festival-rose: "#E0228A"
  lapis: "#4A63E0"
  royal-violet: "#8B3FC1"
  saffron: "#F59E2B"
  mint-ok: "#7EE0B8"
  coral-warn: "#FFA48C"
  live-red: "#FF4D6D"
  open-green: "#4ADE80"
  stage-gold-light: "#FFF3C4"
  stage-ivory: "#F6EEDC"
  king-ice: "#7FB2FF"
  queen-pink: "#FF86C3"
typography:
  display:
    fontFamily: "Montserrat, Segoe UI, system-ui, Arial, sans-serif"
    fontSize: "clamp(2.1rem, 7.2vw, 4.8rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "0.015em"
  headline:
    fontFamily: "Montserrat, Segoe UI, system-ui, Arial, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 800
    letterSpacing: "0.12em"
  motto:
    fontFamily: "Cormorant Garamond, Georgia, Times New Roman, serif"
    fontSize: "clamp(1.05rem, 2.8vw, 1.75rem)"
    fontWeight: 600
  body:
    fontFamily: "Montserrat, Segoe UI, system-ui, -apple-system, Roboto, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Montserrat, Segoe UI, system-ui, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 800
    letterSpacing: "0.06em"
  number:
    fontFamily: "Bungee, Montserrat, system-ui, sans-serif"
    fontWeight: 400
  ceremonial-title:
    fontFamily: "Cormorant Garamond, Georgia, serif"
    fontWeight: 700
    lineHeight: 1.02
rounded:
  field: "12px"
  card: "18px"
  pill: "999px"
spacing:
  xs: "0.35rem"
  sm: "0.7rem"
  md: "1.1rem"
  lg: "1.6rem"
components:
  button-primary:
    backgroundColor: "{colors.ballroom-gold}"
    textColor: "{colors.ink-on-gold}"
    rounded: "{rounded.field}"
    padding: "0.7rem 1.1rem"
  button-default:
    backgroundColor: "rgba(255,255,255,.06)"
    textColor: "{colors.ivory-ink}"
    rounded: "{rounded.field}"
    padding: "0.7rem 1.1rem"
  button-danger:
    backgroundColor: "{colors.festival-rose}"
    textColor: "#FFFFFF"
    rounded: "{rounded.field}"
    padding: "0.7rem 1.1rem"
  switch-pill-open:
    backgroundColor: "rgba(74,222,128,.18)"
    textColor: "#D8FFE8"
    rounded: "{rounded.pill}"
    padding: "0.22rem 0.65rem"
    typography: "{typography.label}"
  switch-pill-closed:
    backgroundColor: "rgba(200,189,230,.12)"
    textColor: "#E4DCF7"
    rounded: "{rounded.pill}"
    padding: "0.22rem 0.65rem"
    typography: "{typography.label}"
  card:
    backgroundColor: "rgba(31,27,86,.86)"
    textColor: "{colors.ivory-ink}"
    rounded: "{rounded.card}"
    padding: "1.6rem 1.25rem"
  input:
    backgroundColor: "rgba(255,255,255,.06)"
    textColor: "{colors.ivory-ink}"
    rounded: "{rounded.field}"
    padding: "0.85rem 1rem"
  count-pill:
    backgroundColor: "transparent"
    textColor: "{colors.lilac-mist}"
    rounded: "{rounded.pill}"
    padding: "0.1rem 0.6rem"
---

# Design System: Global Harmony Gala 2027

## Overview

**Creative North Star: "The Gold-Lit Stage"**

Every screen is a stage at night. The room is deep indigo, taken from the event banner, the event art and a glowing globe sit softly behind everything, and gold light falls on whatever matters: the title, the main action, the number you are looking for. The look is polished and celebratory. Gradients, glows and round pills are welcome, but they serve readability first, because the same world has to work on a guest's phone in a dim hall, on a committee laptop at the registration desk, and on the LED screen in front of the whole room.

The stage is the centre of the night: the lucky draw and the Best Dress show on the LED screen are what the whole hall watches, and every other screen (registration, the committee dashboard, the QR posters) prepares for those moments. The system has two volumes. Guest and committee screens (registration, dashboard, settings) keep the ballroom at a murmur: dark translucent cards, gold edges, clear type, motion only where it carries meaning. The LED screen (lucky draw, Best Dress show) is the ballroom at full volume: big gold display type, crowns, fireworks, petals and countdowns timed to the music. The palette, the type and the shapes are the same at both volumes.

**Key Characteristics:**
- An indigo night background (from the event banner) with the event art behind a dark gradient wash; never a flat white surface.
- Gold carries meaning: the primary action, headings, focus and key numbers.
- Round shapes throughout: pills for switches, chips and big buttons; 12–18px corners for fields and cards.
- Montserrat for everything you read; italic Cormorant Garamond only for the motto and ceremonial lines; Bungee only for draw numbers.
- Celebration effects (fireworks, petals, confetti) belong to reveal moments and are skipped when reduced motion is requested.
- King is ice-blue and Queen is pink, always as a flow over gold and white, never as flat colour blocks.
- Printed or scanned surfaces (the QR posters) stand completely still.

## Colors

A night palette: deep indigo grounds (taken from the event banner), warm gold light, and jewel accents for the event's many cultures.

### Primary
- **Ballroom Gold**: primary buttons (as a gradient from #FBE29A through #E8BE5C to Antique Gold), headings, the 3px focus ring, card borders (at 28% opacity), lucky numbers and key figures.
- **Antique Gold**: the deep end of every gold gradient and the shadow side of gold text.
- **Ink on Gold**: text on gold surfaces only.

### Secondary
- **Festival Rose**: the dot separators in the event line, danger buttons (as a pink gradient), and Queen-side accents.
- **Lapis**: King-side accents and cool counterpoints on the dashboard.
- **King Ice** and **Queen Pink**: the two award colours of the Best Dress show. They appear only inside the King and Queen colour flows (gold, white, the award colour, white, gold), on award titles, labels and winner names.
- **Royal Violet** and **Saffron**: supporting jewel accents in charts, tiles and celebration colours.

### Neutral
- **Indigo Night**: the page background.
- **Indigo Glow**: background glows and raised areas.
- **Ivory Ink**: body text on indigo.
- **Lilac Mist**: secondary text, hints, counts and quiet labels. It reaches about 8:1 on cards, so it is not a contrast risk.
- **Stage Gold Light** and **Stage Ivory**: the LED show's light gold and ivory, for big numbers and body text on the Best Dress slides.

### Status
- **Open Green**: the dot and border of an OPEN switch.
- **Live Red**: the "Live" marker on the dashboard tile. It is the only red on that tile.
- **Mint OK** and **Coral Warn**: success and warning messages.

### Named Rules
**The Gold Means Go Rule.** Gold marks the one thing to act on or read first. If everything is gold, nothing is.

**The Two Crowns Rule.** King and Queen are told apart by colour flow only: King's flow passes through ice-blue, Queen's through pink, both starting and ending in gold. The flow drifts slowly (about 6 seconds) and the glow behind it stays still, so the name is always readable.

**The One Red Rule.** On a tile, red means "Live" and nothing else. A closed state is greyed Lilac, not red. The committee chose the red Live marker; keep it.

## Typography

**Display Font:** Montserrat (with Segoe UI, system-ui, Arial)
**Body Font:** Montserrat (with Segoe UI, system-ui, Roboto, Arial)
**Ceremonial Font:** Cormorant Garamond, italic (with Georgia)
**Number Font:** Bungee (with Montserrat), only for lucky draw numbers
**Stage Serif:** Cormorant Garamond 700 (upright), for the Best Dress titles, nominee names and live vote totals on the LED screen

**Character:** A confident geometric sans for everything functional, with a flowing italic serif reserved for the motto and "Best Dressed of the Evening" style lines. Together they read as a formal invitation.

### Hierarchy
- **Display** (800, clamp 2.1–4.8rem, line-height 1.02, uppercase, gold gradient): the event title on the banner and the big titles in the show.
- **Headline** (800, about 1.1rem, uppercase, wide tracking around 0.12em, gold): section headings such as "STAFF LIST" and "BY DEPARTMENT".
- **Motto** (Cormorant italic 600, clamp 1.05–1.75rem): the motto with gold hairlines on each side.
- **Body** (400, 16px, line-height 1.5): forms, tables and notes. Dashboard tables sit at about 14px.
- **Label** (700–800, 12px, uppercase with letter-spacing up to 0.06em): pills, table headers and switch text.

### Named Rules
**The 12px Floor Rule.** Nothing anyone needs to read on the dashboard goes below 12px. Switch text is 12px, table text about 14px, and table headers 12px.

**The Serif Is Ceremonial Rule.** Cormorant appears only for the motto, ceremonial phrases and the Best Dress stage (award titles, nominee names, the big vote totals). Never use it for buttons, form labels or tables.

**The Lining Numbers Rule.** A big number set in Cormorant uses lining figures (`font-variant-numeric: lining-nums tabular-nums`); its default old-style figures drop below the line and collide with the label underneath.

## Layout

Guest pages use a narrow centred column (main up to 30rem). On landscape screens of 900px and wider, the banner sits on the left and the form on the right. The dashboard uses a wide layout (up to 1100px):
- a left side menu that collapses to an icon rail;
- the banner;
- a row of tiles (four columns, with the Staff registered tile at least 450px);
- a two-column body: the Staff List and By Department.

Breakpoints:
- **1240px:** below this the Staff registered tile takes its own row.
- **1100px:** below this the tiles go to two columns and the body to one column.
- **640px:** phones. The staff table keeps Lucky No., Name, Department and Table and drops Email and Time.

Spacing follows a loose rem rhythm (0.35, 0.7, 1.1, 1.6rem). Cards pad generously; tables and tiles are tighter.

The LED screen uses viewport units (vh/vw) throughout so slides fill any projector. A logo and ticker header sits at the top, with the stage in the middle. Every slide must fit 1280 × 719 (a laptop at 150% scaling) as well as 1920 × 1080; photos shrink to fit (never under 55%) before any name or line leaves the screen.

On the dashboard, anything split by award sits in two side-by-side sections, King on the left and Queen on the right, each with its own form and list; they stack below 900px.

## Elevation & Depth

Depth comes from layered translucency and light, not hard shadows:
- Cards are translucent indigo (86% opacity) with a thin gold border over the blurred event art.
- One long, soft drop shadow places each card in the room.
- Gold elements glow instead of casting shadows: the primary button glow and the gold focus ring.

### Shadow Vocabulary
- **Card float** (`box-shadow: 0 30px 70px -40px rgba(0,0,0,.8)`): every card and panel.
- **Gold glow** (`box-shadow: 0 10px 30px -12px rgba(242,207,115,.7)`): the primary button.
- **Badge lift** (`box-shadow: 0 6px 18px -6px rgba(0,0,0,.6)`): small floating badges and bars.

### Named Rules
**The Soft Glow Rule.** Glows stay soft and warm, never harsh neon. A glow marks something alive, such as a primary action, an open switch or a live dot.

## Shapes

Everything is rounded. The radius steps are:
- **Pill** (999px): switches, chips, count badges, progress tracks and full-width big buttons.
- **Field** (12px): standard buttons and inputs.
- **Card** (18px): panels and tiles.
- 14–16px for inner panels.
- 24–28px for large show frames.

Borders are thin (1px) and gold at low opacity. The 3D logo cards and the crown icons are the only ornamental silhouettes.

## Components

### Buttons
Polished and celebratory, but plainly buttons.
- **Shape:** gently rounded (12px). Big call-to-action buttons are full-width pills.
- **Primary:** gold gradient (#FBE29A to #E8BE5C to Antique Gold), Ink-on-Gold text, weight 700, with the gold glow.
- **Default:** a faint white wash (6%) with a thin gold border and Ivory text.
- **Danger:** a pink gradient (#FF6FB5 to #E23C8C) with white text, for destructive actions only. Disabled danger buttons drop to 45% opacity with reduced saturation and a not-allowed cursor.
- **Hover / focus:** a slight brightness lift, and the 3px Ballroom Gold focus ring offset by 3px.

### Switch Pill (signature)
The one-click open/close control for registration and voting.
- 12px uppercase label with a coloured dot and a 44px invisible tap area.
- **OPEN:** a green dot and border on a soft green wash.
- **CLOSED:** a grey Lilac dot and border on a faint Lilac wash.
- **Saving:** the switch flips at once and its dot breathes (pulses) until the background save lands; it stays clickable. Reduced motion shows a dimmed dot instead.
- `role="switch"` with `aria-checked`. The Undo bar appears immediately; a failed save flips the switch back and says "Not saved: …".

### Cards / Containers
- **Corner Style:** 18px.
- **Background:** translucent indigo with a 6px backdrop blur.
- **Shadow Strategy:** card float (see Elevation & Depth).
- **Border:** 1px gold at 28% opacity.
- **Internal Padding:** 1.6rem × 1.25rem; tiles are tighter.

### Inputs / Fields
- **Style:** full-width, 12px corners, a faint white wash, a thin gold border and 1.1rem text on guest pages. The dashboard search is about 15px with a Lilac placeholder.
- **Focus:** the gold focus ring.

### Chips and Count Pills
- **Count pill:** a Lilac outline pill such as "64 staff" or "8 departments".
- **Chip:** a gold outline pill with tabular numbers, used on draw screens.

### Undo Bar
- Fixed at the bottom centre with a gold border.
- A 44px "↶ Undo" button, shown for 8 seconds after a switch change.
- `role="status"`. The entrance animation is skipped under reduced motion.

### Lucky Draw Phone (signature)
- A landscape phone frame in the middle of the stage holds the lucky number in Bungee with a dark stroke. The number shrinks to fit the frame; it is never cut.
- Below it: a status card (Ready, Drawing now…, Please come forward), the one gold action, and the "Already drawn" chips.
- A winner opens the full-screen CONGRATULATIONS view (photo or initials, number, name, department, prize) with gold confetti and fireworks.

### Best Dress Slide (signature)
- Indigo stage with spotlight beams, the dotted gold globe and the four turning logos.
- Award titles and winner names use the King or Queen colour flow; nominees sit in gold portrait frames (3:4).
- Live Results shows one big vote total per award, never names or ranks before the reveal.
- Operator controls (dots, arrows, music, voting switch) fade with the cursor after 2 seconds without mouse movement.

### QR Poster
- One card: event line, icons, a two-line title, the motto in Cormorant, a white QR tile in a glowing frame, and a short call to action.
- Completely still: no animation or transition, because posters are printed or left open on a laptop or iPad for scanning.

### Navigation
- **Side menu:** the dashboard's left menu. Grouped items are separated by gold bars, and each item has an icon tile in its group colour.
- **Desktop:** it collapses to an icon rail.
- **Phones:** it opens from a ☰ MENU chip.
- Links that open another screen (registration, draw, Best Dress) sit alongside in-page settings items.

## Do's and Don'ts

### Do:
- **Do** use Ballroom Gold for the single primary action and for headings; keep secondary buttons on the faint white wash.
- **Do** keep dashboard text at 12px or more and touch targets at 44px or more.
- **Do** show CLOSED or inactive states in grey Lilac, and keep red only for the "Live" marker.
- **Do** keep the event art and indigo wash behind every page, and float content on translucent cards with a thin gold border.
- **Do** time celebration effects to their moment (fireworks burst as the winner appears) and skip them under reduced motion.
- **Do** keep the QR posters completely still.
- **Do** give each award its own section on committee screens, so nobody has to pick King or Queen from a list.

### Don't:
- **Don't** put a staff ID or email on the LED screen; show name and department only.
- **Don't** use Cormorant Garamond for buttons, form labels or tables.
- **Don't** show names, bars or ranks of the King and Queen votes before the countdown reveals the winner; the winner's own vote count appears with the reveal. Exception (owner, 2026-12-18): the committee dashboard overview may show the live top 3 with names, because that laptop is kept away from guests; the rule holds for every screen guests can see.
- **Don't** add a confirm pop-up to the open/close switches; use the Undo bar.
- **Don't** restyle the dashboard banner or top tiles without the committee asking. The side menu may be tidied, such as new-tab icons or clearer names, while keeping its layout.
- **Don't** use harsh neon glows; glows stay soft and warm.
