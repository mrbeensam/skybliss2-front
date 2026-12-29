# Sky Bliss Shipping Agency: website frontend

"Book your slot on the ship, like a flight seat." React, TypeScript, Vite, GSAP and hand-built SVG. Frontend only; `../backend` is intentionally empty until the frontend is approved.

## Run

    npm install
    npm run dev                        # development server
    npm run build && npm run preview   # production preview at http://localhost:4173

## Configuration

Copy `.env.example` to `.env`. Set `VITE_WHATSAPP_NUMBER` (digits with country code) once Sky Bliss approves a number, then rebuild. Until then the WhatsApp button stays disabled.

Content lives in `src/data/`. `src/services/shippingService.ts` is the boundary for the future backend.

## Demo data

Routes, transit times, frequencies, cut-offs, slot availability and slot/equipment compatibility are illustrative. Nothing is booked, held or tracked.

## Artwork and motion

Ship, containers, cranes and scenes are generic hand-drawn SVG illustrations, not renderings of any real vessel. The coastline is Natural Earth 1:50m (public domain) in `src/data/coastline.ts`; the lines in `src/data/seaPaths.ts` are illustrative, not navigation data.

The scroll-driven shipment story is in `src/sections/Story.tsx` and `src/sections/story/`; `timeline.ts` holds every movement as a function of one scroll value.

Moving parts (crane, truck, ship, map routes) sit on their own layers so they do not repaint the large drawings behind them. Keep that split, and avoid looping CSS animations inside the large SVGs.

## Before going live, confirm

- WhatsApp number, and the email and phone numbers to publish.
- The nine shipment steps and their wording: they follow standard NVOCC practice, not a published Sky Bliss procedure.
- 22 countries / 65+ ports, and the port list (from the brochure; the current website lists some different ports).
- Branches (Mundra, Chennai, Hazira, Ludhiana; from the brochure) and social links.
- Production domain: canonical URL, Open Graph tags, `robots.txt` and `sitemap.xml` assume https://skyblissindia.com/.
- Privacy Policy and Terms of Use: none were found, so none are linked.
- Rights to reuse the logo taken from the existing website.
