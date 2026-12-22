# Welldone Health — RxFlow Prescription UI

An interactive, zero-backend clinical prescription & EMR web application built strictly on the **Welldone Clinic Design System (30 Color Foundation variables)** and exported Figma assets.

Open `index.html` directly in any modern browser — no build step, server, or external dependencies required. All state persists locally in `localStorage`.

## Screens & Interactive Flows

1. **Welcome Screen** — Exact Welldone Health landing screen (`Krishana Clinic`, `Create ABHA`, `NK` profile menu, notification bell, collapsible sidebar, `Get Started →`).
2. **Patient Queue Board** — Toggle between **Cards** (3-column folder-tabbed ABHA status cards) and **Details** (table view), with **Queue / Recent / Delay** tabs.
3. **Patient Profile Dashboard** — Populated & empty states for new patients across **Quick Actions**, **ABHA Health Records**, **EHR Documents**, **Patient Health Trends** (SVG chart + `Recent values` 1400px scrollable modal), **Vaccination Chart**, **Growth Chart**, **Past History** (3 recent + `View more records` scrollable), and optional **Dental Chart** (enable/disable via **Manage Cards**).
4. **Adjust View & Manage Cards** — 4 layout presets (**Clinical Grid**, **Analytics Focus**, **Records First**, **Compact Focus**) and toggles strictly for **Dental Chart**, **Vaccination Chart**, and **Growth Chart**.
5. **ABHA Studio & Consent Flow** — ABHA ID creation/linking sandbox, Counter menu, **Upload Document** modal with colored tags, **Request A Medical Record / Generate Consent Form** with mobile-approval simulation, and **ABHA Medical Records Viewer**.
6. **Quick Pay & Transaction History** — 3-step payment wizard (**Services** with custom service creation → **Payment** QR/Cash → **Complete**) for unpaid tokens; opens directly to **Transactions** for paid tokens while keeping **Quick Pay** switchable for extra charges.
7. **Vitals Entry & Configure Vitals** — Dynamic vitals form driven by drag-and-drop visibility/unit configuration and **Calculators** (`BMI`, `BSA`, `EDD`, `Waist-hip-ratio`, `Quicki`, `Child`, `Meld`, `eGFR`).
8. **New Case Study EMR & Print Preview** — 11 color-coded collapsible accordion sections, **EMR Settings** drawer, **Templates** drawer, **Past Visits** timeline, dark-navy **Print Preview** with **Reference Doctor** sidebar, **English / Hindi / Marathi** labels, and **Printed Successfully!** flow.

## Structure

- `index.html` — Application shell, views, drawers, and modals
- `styles.css` — 30 Welldone Clinic Color Foundation CSS tokens, responsive layouts, and `@media print` styles
- `app.js` — Complete client-side EMR state engine and interactions
- `assets/` — 13 local PNG/SVG icons, logos, and illustrations
