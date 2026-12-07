---
name: Transportes Romeliza
description: Sitio de empresa de buses del sur del Perú, azul marino y amarillo sobre blanco, que cierra cada compra en WhatsApp.
colors:
  navy: "#0b2559"
  yellow: "#ffc629"
  blue: "#1d4ed8"
  blue-50: "#e8f0fe"
  surface: "#f3f6fb"
  white: "#ffffff"
  ink: "#0f1b33"
  ink-2: "#4a5671"
  line: "#dfe5ef"
  map-off: "#dbe3f0"
  alarm: "#b42318"
typography:
  display:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "4.25rem"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.3
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.25
rounded:
  md: "12px"
  lg: "16px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "20px"
  lg: "24px"
  xl: "40px"
  section: "96px"
components:
  button-go:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.navy}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "10px 24px"
    height: "48px"
  button-primary:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
    padding: "10px 24px"
    height: "48px"
  button-outline:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy}"
    rounded: "{rounded.md}"
    padding: "10px 24px"
    height: "48px"
  field-input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "48px"
  panel:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.lg}"
    padding: "24px"
  icon-dot:
    backgroundColor: "{colors.blue-50}"
    textColor: "{colors.blue}"
    rounded: "{rounded.full}"
    size: "48px"
  page-header:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    padding: "64px 24px"
---

# Design System: Transportes Romeliza

## Overview

**Creative North Star: "La línea de buses bien hecha"**

This is the bus-company site everyone in Peru already knows how to use, executed with precision: a full-width road photograph under a navy veil, a white search panel mounted on its lower edge, routes as photo cards with a price, and a navy band to close. The world was built from a reference the user supplied (navy, yellow, white) and deliberately rejects conceptual decoration. Familiarity is the feature; the craft is in the spacing, the contrast and the finished states.

Navy carries structure (hero veil, inner-page headers, closing band, footer), white and a pale blue-grey alternate section by section, and yellow is spent sparingly on what matters: the highlighted phrase of the headline and the action that sends the order. Type is one friendly geometric sans, Figtree, at 800 for headlines and 400 for reading. Density is relaxed on the home page (96px section rhythm) and tighter in the tools (route schedules, forms).

Photography is real-place stock of the actual routes (Panamericana Sur, Arequipa, Lima, Cusco, Chala, Nasca), loaded through the CMS and meant to be replaced by the client's own photos. Every shipped photo carries its provenance in `src/seed/fotos/CREDITOS.md`.

**Key Characteristics:**
- Navy structure, white and blue-grey sections, yellow only as the voice of the action.
- One sans (Figtree), 800 with tight tracking for headlines, 400 for reading.
- White panels with 16px corners and one soft navy-tinted shadow; flat everywhere else.
- 1.8-stroke line icons, usually in a pale-blue circle.
- WhatsApp is the only checkout; every yellow button ends there or at the search panel.

## Colors

A two-color brand (navy and yellow) on white, with a single functional blue for links, icons and focus.

### Primary
- **Ruta Marino** (navy): structure and authority. Hero veil, inner-page header band, closing band, footer, the FAQ help card, all headings and prices on white. Secondary buttons are navy outline or navy fill. Editable in the CMS as `colorSecundario` (arrives as `--brand-2`).

### Secondary
- **Amarillo Pasaje** (yellow): the accent. On white it appears only as a fill behind navy text (the main action button, the wordmark tile, the Libro de Reclamaciones tile, the open state of an FAQ toggle, the current-page underline in the nav, selected departments on the map). On navy it may also be text or icon color: the highlighted headline phrase, check marks, the closing-band figures. Editable in the CMS as `colorPrimario` (arrives as `--brand`).

### Tertiary
- **Azul Enlace** (blue): inline links ("Ver horarios", "Requisitos…"), icon strokes inside the icon circle, input focus border and the global focus ring.
- **Azul Niebla** (blue-50): the circle behind icons, image placeholders before a photo loads, the active item in the mobile menu.

### Neutral
- **Blanco** (white): page ground, panels, cards, inputs.
- **Gris Andén** (surface): alternate section ground, the mobile-menu hover, disabled inputs.
- **Tinta** (ink): default text.
- **Tinta Suave** (ink-2): secondary text, metadata, descriptions, field icons.
- **Línea** (line): input borders, card dividers, header bottom border, FAQ card border.
- **Mapa Apagado** (map-off): departments without an agency on the Peru map.
- **Alarma** (alarm): form errors only (border, ring and message).

### Named Rules
**The Yellow Voice Rule.** Yellow is the headline's highlighted phrase and the action that sends an order; it is never body text, never a section background, and never text on white (it fails contrast). Within any single panel or band there is at most one yellow button.

**The Brand-Is-Editable Rule.** Navy and yellow are CMS settings. Always reference them as `--color-navy` / `--color-yellow` (or derived `color-mix` values), never hard-code their hex, so a client color change reaches every surface.

## Typography

**Display Font:** Figtree (with ui-sans-serif, system-ui)
**Body Font:** Figtree
**Label/Mono Font:** Figtree; numbers use `tabular-nums` wherever they compare (prices, times, phone numbers, figures).

**Character:** A friendly geometric sans that reads as modern transport signage: heavy and compact in headlines, plain and open in text.

### Hierarchy
- **Display** (800, 2.5rem mobile, 3.75rem sm, 4.25rem lg; line-height 1.08; -0.02em): the home hero headline, max ~24ch, with its highlighted phrase in yellow; when the phrase ends the headline it takes its own line (white line, yellow line), so the headline reads in two lines from 768px up. On wide but short screens (≥1024px wide, ≤736px tall, the `bajo` variant) it steps down to 3.5rem. Inner-page headers use the same style at 2.4rem / 3.25rem; the route page title 2.75rem / 4rem.
- **Headline** (800, 2rem mobile, 2.5rem sm; 1.08; -0.02em): section titles, always navy on light grounds, white on navy.
- **Title** (800, 1.125 to 1.25rem): card titles (route "Arequipa → Lima"), benefit titles, office department names. Prices in cards step up to 1.5rem 800.
- **Body** (400, 1rem to 1.125rem, line-height ~1.6): descriptions in ink-2; lead paragraphs at 1.05 to 1.125rem. Measure capped at 46 to 68ch.
- **Label** (600, 0.875rem): form labels above every field; buttons use 700 at 0.975rem.

### Named Rules
**The Two Weights Rule.** Headings are 800, reading text is 400; 600 and 700 are reserved for labels, links and buttons. No light or italic display.

**The Highlight Rule.** The yellow phrase in a headline is chosen by content, not by code: text wrapped in `*asterisks*` in the CMS, otherwise everything after the last comma, otherwise the last word.

## Layout

A centered container of 72rem (1152px) with 16px side padding on mobile and 24px from 640px. Home sections alternate white and surface grounds with 80px (mobile) / 96px (sm+) vertical padding. Section heads sit left-aligned; a secondary navy-outline link ("Todas las rutas") aligns to the right of the head on desktop.

The hero is full-bleed photo with a horizontal navy gradient (94% → 25% opacity, left to right) on desktop and a near-solid vertical navy veil on mobile; the search panel overlaps the photo's bottom edge by 64px (mobile) / 96px (lg). On mobile and desktop the search stays inside the first viewport down to its button (checked at 1917×870, 1440×900, 1280×720, 1024×768, 768×1024, 390×844).

Grids: route cards 1 / 2 / 3 columns with 20px gaps; service cards 1 / 2 / 4; text-plus-media pairs split roughly 1.15 : 1 at lg. Route pages put the order panel in a right 24rem column that rises into the navy header (-256px) on desktop. Breakpoints are Tailwind's defaults (640, 1024); the nav collapses to a menu below 1024px.

## Elevation & Depth

Flat by default, with one shadow. White panels (search, route cards, service cards, parcel guide, open FAQ item, mobile menu) lift on a single soft, navy-tinted, negative-spread shadow. Everything else separates by ground color (white vs surface vs navy) or a 1px line border.

### Shadow Vocabulary
- **Card** (`box-shadow: 0 12px 32px -14px rgb(11 37 89 / 0.22)`): every resting white panel; also the hover state of bordered list rows (office departments).
- **Card Hover** (`box-shadow: 0 18px 40px -14px rgb(11 37 89 / 0.35)`): route cards on hover, paired with a 1.03 photo zoom.

### Named Rules
**The One Shadow Rule.** One shadow, tinted navy, never grey or black, never hard-offset. A bordered row may gain the card shadow on hover; nothing else is lifted.

## Shapes

Gently rounded throughout. 12px for interactive controls (buttons, inputs, the menu toggle, the wordmark tile, the footer's Libro tile); 16px for containers (panels, cards, FAQ items, photo frames, the navy help card, office rows). Circles for icon dots, social links and step numbers. Photos are clipped by their container's radius, never free-floating with square corners. Icons are 24px-grid line drawings, stroke 1.8, round caps and joins.

## Components

### Buttons
Solid, roomy, unmistakable; every button is at least 48px tall.
- **Shape:** gently rounded (12px), 10px × 24px padding, 700 weight at 0.975rem, icon gap 8px.
- **Go (main action):** yellow fill, navy text; hover darkens to yellow mixed 88% with black. Used for "Enviar por WhatsApp", "Cotizar por WhatsApp", "Comprar pasaje", "Buscar mi pasaje". 56px tall when it is the full-width final step of a form.
- **Primary:** navy fill, white text; hover mixes navy 85% with white.
- **Outline (secondary):** white fill, navy text, 1.5px navy border at 25% opacity, full navy border on hover. On navy grounds the outline turns white at 40%, full white on hover.
- **Text link action:** blue, 700, trailing arrow, underline on hover, 44px minimum target.
- **Focus:** a 2.5px blue outline offset 2px on every focusable element.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** white on white or surface grounds.
- **Shadow Strategy:** the Card shadow at rest; route cards deepen on hover.
- **Border:** none on panels; 1px line on list rows and FAQ items, which gain the shadow when hovered or open.
- **Internal Padding:** 20px (route card body), 24px (service cards, search panel on sm+), 40px (parcel guide on sm+).

### Inputs / Fields
- **Style:** 48px tall, white, 1px line border, 12px radius, 14px horizontal padding, 16px text (prevents iOS zoom). Labels sit above in 14px 600 ink. In the hero search, origin and destination carry a pin icon at lg.
- **Hover / Focus:** border darkens toward ink-2 on hover; focus turns the border blue with a 2px blue ring at 15%.
- **Error / Disabled:** `aria-invalid` turns border and ring alarm red, with a single alarm message ("Falta el destino y la fecha.") below the fields; disabled fields take the surface ground and ink-2 text.

### Navigation
- **Header:** sticky, white at 85 to 95% with backdrop blur, 1px line bottom border, 72px tall. Wordmark left (yellow 40px tile with a bus icon, name in 800 navy), links center, yellow "Comprar pasaje" right.
- **Links:** 0.95rem 600 ink, blue on hover; the current page turns navy with a 3px yellow rounded underline.
- **Mobile:** a 48px bordered menu toggle opens a white panel of 48px rows (current row on blue-50) ending in the yellow "Comprar pasaje". Works as a native `<details>` before JavaScript loads.
- **Footer:** navy, four columns (contact, main routes, information, Libro de Reclamaciones tile plus social circles), links white at 80%.

### Icon Dot
A pale-blue circle (blue-50) holding a blue 1.8-stroke icon; 36 to 48px. Used for benefits, office rows, the swap button in search (fills blue with white icon on hover) and the FAQ toggle (rotates 45° and turns yellow with navy icon when open).

### Search Panel (signature)
The white panel mounted on the hero's lower edge: Desde, swap, Hacia, Fecha de viaje, Pasajeros, Salida and the yellow "Pedir pasaje" (WhatsApp icon) in one row at lg, a two-column stack on mobile. Below a line divider, a live status line shows either the missing fields (alarm), the chosen route's "desde" price in 800 navy with a "Ver horarios" link, or a WhatsApp reassurance line.

### Route Card (signature)
White panel, 16:10 destination photo (blue-50 with a bus icon when absent), title "Origen → Destino" in 1.25rem 800 navy, duration and daily departures with small icons in ink-2, then a line divider above "Desde S/ 70" (1.5rem 800 navy, tabular) and a small navy-outline "Ver horarios" pill. The whole card is the link.

### Navy Band
Full-bleed navy with an optional photo under an 85% navy veil: used for inner-page headers (title + subtitle in white) and the home closing band (headline, yellow figures in 1.875rem 800, a yellow action and a white-outline WhatsApp action).

## Do's and Don'ts

### Do:
- **Do** give each panel or band one main action in yellow with navy text, and make every other action navy outline or a blue text link.
- **Do** alternate white and surface (#F3F6FB) section grounds at 80 / 96px vertical rhythm, and close long pages on a navy band.
- **Do** set prices, times, phone numbers and figures with `tabular-nums`, prices in 800 navy.
- **Do** put line icons in the pale-blue icon dot at stroke 1.8; inline icons inherit text color.
- **Do** keep every tap target at least 44px and every form field at 48px with a visible label above it.
- **Do** record the source and license of every photo in `src/seed/fotos/CREDITOS.md` and keep photos replaceable from the CMS.

### Don't:
- **Don't** use yellow for body text, section backgrounds, or any text on a white ground.
- **Don't** hard-code the navy or yellow hex in components; they come from the CMS.
- **Don't** add testimonials, ratings, an app-download section, or online payment UI: none exist, and WhatsApp is the only checkout.
- **Don't** introduce a second shadow, grey or black shadows, or hard offset shadows.
- **Don't** add a second typeface or weights other than 400, 600, 700 and 800.
- **Don't** show stock photos of buses, terminals or people presented as Romeliza's own; photos are of the real places on the routes.
