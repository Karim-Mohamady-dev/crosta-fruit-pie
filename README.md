# Crosta — Fruit Pie Bakery (demo)

An original rebuild inspired by SmartDuke Technologies Facebook reel 23
("blueberry", 233 views) — a fruit pie / dessert site showing a pie at €42.

**Honest caveat: cover-frame-only build.** The reel could not be watched in
full behind Facebook's login wall, so this site is a faithful interpretation
of the type of site shown (a warm bakery fruit-pie shop with the €42 pie),
not a frame-by-frame copy. No source code, images, or assets were copied
from anyone; all code was written for this project and all visuals are
CSS/SVG only (no photos).

## What it does

- Hero with a CSS/SVG fruit-pie visual; "Pie of the day" featured at €42
  (Blueberry, as in the reel).
- Flavor selector (Blueberry €42, Apple €38, Cherry €44, Mixed Berry €46)
  that live-changes the pie visual (filling/fruit colors), the description,
  and the price.
- Slice builder: whole pie vs by-the-slice (€7/slice), quantity stepper,
  live total, add-to-cart.
- Six more bakes (mini pies, tarts, galettes) with euro prices and
  add-to-cart.
- Bakery story section (baked daily, local fruit, real butter).
- Cart drawer (quantities, remove, subtotal) persisted in localStorage,
  with a validated demo checkout (name/email/address, pickup free /
  delivery €4) that returns a demo order number. **No payment is taken —
  everything is labeled demo.**
- Header with working search (filters the bakes), EN/عربي language switcher
  with full RTL for Arabic and a saved language preference, and a cart badge
  that pops when an item is added.

## Stack

React 19 + TypeScript + Vite + Tailwind CSS v4, `@phosphor-icons/react`.
Bilingual locales in `locales/en/common.json` and `locales/ar/common.json`
with exact key parity. Prices in euros throughout.

## Run

```bash
npm run build   # tsc + vite
npm run dev     # local dev server
```

Local build only — not pushed to GitHub, not deployed to Vercel.
