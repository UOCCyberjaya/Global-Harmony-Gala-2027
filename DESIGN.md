---
name: Global Harmony Gala 2027
description: One-night gala app: registration, committee dashboard, lucky draw and the King & Queen show, in plum and gold.
colors:
  night-plum: "#160e33"
  plum-glow: "#3b1a6e"
  ballroom-gold: "#F2CF73"
  antique-gold: "#C9962E"
  ink-on-gold: "#1d1140"
  ivory-ink: "#FBF3DC"
  lilac-mist: "#C8BDE6"
  festival-rose: "#E0228A"
  lapis: "#4A63E0"
  royal-violet: "#8B3FC1"
  saffron: "#F59E2B"
  mint-ok: "#7EE0B8"
  coral-warn: "#FFA48C"
  live-red: "#FF4D6D"
  open-green: "#4ADE80"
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
    backgroundColor: "rgba(34,20,78,.86)"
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

**Creative North Star: "The Gold-Lit Ballroom"**

Every screen is a hall at night. The room is deep plum, the event art and a glowing globe sit softly behind everything, and gold light falls on whatever matters: the title, the main action, the number you are looking for. The look is polished and celebratory. Gradients, glows and round pills are welcome, but they serve readability first, because the same world has to work on a guest's phone in a dim hall, on a committee laptop at the registration desk, and on the LED screen in front of the whole room.

The system has two volumes. Guest and committee screens (registration, dashboard, settings) keep the ballroom at a murmur: dark translucent cards, gold edges, clear type, motion only where it carries meaning. The LED screen (lucky draw, Best Dress show) is the ballroom at full volume: big gold display type, crowns, fireworks, petals and countdowns timed to the music. The palette, the type and the shapes are the same at both volumes.

**Key Characteristics:**
- A plum night background with the event art behind a dark gradient wash; never a flat white surface.
- Gold carries meaning: the primary action, headings, focus and key numbers.
- Round shapes throughout: pills for switches, chips and big buttons; 12–18px corners for fields and cards.
- Montserrat for everything you read; italic Cormorant Garamond only for the motto and ceremonial lines; Bungee only for draw numbers.
- Celebration effects (fireworks, petals, confetti) belong to reveal moments and are skipped when reduced motion is requested.

## Colors

A night palette: deep plum grounds, warm gold light, and jewel accents for the event's many cultures.

### Primary
- **Ballroom Gold**: primary buttons (as a gradient from #FBE29A through #E8BE5C to Antique Gold), headings, the 3px focus ring, card borders (at 28% opacity), lucky numbers and key figures.
- **Antique Gold**: the deep end of every gold gradient and the shadow side of gold text.
- **Ink on Gold**: text on gold surfaces only.

### Secondary
- **Festival Rose**: the dot separators in the event line, danger buttons (as a pink gradient), and Queen-side accents.
- **Lapis**: King-side accents and cool counterpoints in the show.
- **Royal Violet** and **Saffron**: supporting jewel accents in charts, tiles and celebration colours.

### Neutral
- **Night Plum**: the page background.
- **Plum Glow**: background glows and raised plum areas.
- **Ivory Ink**: body text on plum.
- **Lilac Mist**: secondary text, hints, counts and quiet labels. It reaches about 8:1 on cards, so it is not a contrast risk.

### Status
- **Open Green**: the dot and border of an OPEN switch.
- **Live Red**: the "Live" marker on the dashboard tile. It is the only red on that tile.
- **Mint OK** and **Coral Warn**: success and warning messages.

### Named Rules
**The Gold Means Go Rule.** Gold marks the one thing to act on or read first. If everything is gold, nothing is.

**The One Red Rule.** On a tile, red means "Live" and nothing else. A closed state is greyed Lilac, not red. The committee chose the red Live marker; keep it.

## Typography

**Display Font:** Montserrat (with Segoe UI, system-ui, Arial)
**Body Font:** Montserrat (with Segoe UI, system-ui, Roboto, Arial)
**Ceremonial Font:** Cormorant Garamond, italic (with Georgia)
**Number Font:** Bungee (with Montserrat), only for lucky draw numbers

**Character:** A confident geometric sans for everything functional, with a flowing italic serif reserved for the motto and "Best Dressed of the Evening" style lines. Together they read as a formal invitation.

### Hierarchy
- **Display** (800, clamp 2.1–4.8rem, line-height 1.02, uppercase, gold gradient): the event title on the banner and the big titles in the show.
- **Headline** (800, about 1.1rem, uppercase, wide tracking around 0.12em, gold): section headings such as "STAFF LIST" and "BY DEPARTMENT".
- **Motto** (Cormorant italic 600, clamp 1.05–1.75rem): the motto with gold hairlines on each side.
- **Body** (400, 16px, line-height 1.5): forms, tables and notes. Dashboard tables sit at about 14px.
- **Label** (700–800, 12px, uppercase with letter-spacing up to 0.06em): pills, table headers and switch text.

### Named Rules
**The 12px Floor Rule.** Nothing anyone needs to read on the dashboard goes below 12px. Switch text is 12px, table text about 14px, and table headers 12px.

**The Serif Is Ceremonial Rule.** Cormorant appears only for the motto and ceremonial phrases. Never use it for data, buttons or labels.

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

The LED screen uses viewport units (vh/vw) throughout so slides fill any projector. A logo and ticker header sits at the top, with the stage in the middle.

## Elevation & Depth

Depth comes from layered translucency and light, not hard shadows:
- Cards are translucent plum (86% opacity) with a thin gold border over the blurred event art.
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
- **Background:** translucent plum with a 6px backdrop blur.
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
- **Do** keep the event art and plum wash behind every page, and float content on translucent cards with a thin gold border.
- **Do** time celebration effects to their moment (fireworks burst as the winner appears) and skip them under reduced motion.

### Don't:
- **Don't** put a staff ID or email on the LED screen; show name and department only.
- **Don't** use Cormorant Garamond for data, buttons or labels.
- **Don't** add a confirm pop-up to the open/close switches; use the Undo bar.
- **Don't** restyle the dashboard banner or top tiles without the committee asking. The side menu may be tidied, such as new-tab icons or clearer names, while keeping its layout.
- **Don't** use harsh neon glows; glows stay soft and warm.
