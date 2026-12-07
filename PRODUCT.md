# Product

## Platform

web

## Users

- **Primary: interprovincial bus passengers in southern Peru.** People traveling from and to Arequipa, Lima, Cusco and the towns of the Panamericana Sur (Camaná, Chala, Nasca), mostly buying from a mobile phone, often a mid or low-end Android, sometimes outdoors. They want to know when the bus leaves, how much it costs and how to secure a seat, then finish the purchase in WhatsApp.
- **Secondary: people and small businesses sending parcels and cargo** (encomiendas y carga) between the cities where Romeliza has agencies. They want to know whether a destination is covered, what to bring and how to get a quote.
- **Occasional: customers filing a complaint** in the legally required Libro de Reclamaciones, usually already upset.

## Product Purpose

The public website and admin CMS of Transportes Romeliza S.A.C. (RUC 20273841700), an Arequipa-based interprovincial passenger and parcel transport company. The site shows routes, departure times, prices "desde", offices, and parcel services, then hands a ready-written order to the company's WhatsApp sales line. The client edits all content from the Payload CMS at `/admin`.

Success means a visitor reaches WhatsApp with a complete order (route, date, passengers, departure) and enough confidence to pay, and the company can keep routes, schedules and offices current without a developer.

## Positioning

Price and frequency: on its routes, Romeliza competes against the large national lines (Cruz del Sur, Flores, Civa) with lower fares and more daily departures. *Pending client confirmation with real fares and schedules; do not publish comparative claims ("más barato que…") until the client supplies evidence.*

## Operating Context

- Sales happen only through WhatsApp (`wa.me` links with a pre-written message) and at the company's agencies; there is no online payment or seat map. Payment in chat is by Yape, Plin or bank transfer.
- Departures leave from the Terminal Terrestre de Arequipa and agencies along the routes.
- Peruvian consumer law applies: the Libro de Reclamaciones virtual (Ley N.º 29571, D.S. 011-2011-PCM) is mandatory, with a 15-business-day response deadline; records cannot be deleted. Personal data falls under Ley N.º 29733.
- Language: Spanish (es-PE).

## Capabilities and Constraints

- Stack: Next.js 16 (App Router) + Payload CMS 3 in one app, Tailwind CSS 4, TypeScript; SQLite in development, Postgres in production; SMTP via Nodemailer for complaint receipts.
- CMS collections: Rutas (with departures), Oficinas, Departamentos (map), Preguntas frecuentes, Libro de Reclamaciones. Globals: Configuración general, Página de inicio, Encomiendas, Nosotros.
- Peru map highlights departments that have at least one office.
- Undecided: intermediate boarding points and arrival times per departure; price per bus service; parcel tariffs and tracking.

## Brand Commitments

- Name: "Romeliza" (trade name), legal name "Transportes Romeliza S.A.C.", RUC 20273841700. Existing Facebook page: facebook.com/RomelizaSAC.
- Tone chosen by the user: **confiable y sobrio** (trustworthy, sober, airline-like precision).
- No logo has been supplied yet.

## Evidence on Hand

- **Confirmed:** legal name, RUC, Arequipa headquarters, interprovincial passengers and parcels, service to Lima, Cusco and Chala, departures from the Terminal Terrestre de Arequipa.
- **This is a sales demo.** Everything else in the seed (`src/seed/index.ts`) is illustrative and must be replaced before launch: fares, schedules, durations, office addresses, phone and WhatsApp numbers (999 999 999 is a placeholder), emails, the "+30 años" and "+1 millón" figures, company history, mission, vision and fleet.
- **Absent, must not be fabricated:** logo, photography of buses, terminals or routes, testimonials, punctuality statistics, comparative price claims, certifications.

## Product Principles

1. **Finish half the sale before WhatsApp.** The site collects route, date, passengers and departure so the sales agent receives a complete order, not a template to fill in.
2. **Schedules and fares are the product.** Departure time, arrival, price and boarding point must be visible and exact; precision earns trust more than decoration.
3. **Built for a cheap phone in daylight.** Every buying path must work one-handed on a small Android screen with poor light and slow data.
4. **Honest by default.** Never claim what the company cannot back (an email that was not sent, a statistic nobody measured, a seat that is not confirmed).
5. **The client runs it alone.** Every piece of content a passenger depends on must be editable in the CMS without a developer.

## Accessibility & Inclusion

Target WCAG 2.2 AA. Audience includes older travelers on low-end devices: text contrast at or above 4.5:1, touch targets of at least 44 px for primary actions, visible keyboard focus, and forms whose errors never erase what the user typed.
