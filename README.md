# MedKit — Never Miss a Dose

**Live:** https://abhiramunni.github.io/medkit/

MedKit is your home medicine cabinet, sorted: dose reminders, refill alerts, expiry watch and a 7-day adherence record — for you and your family. One self-contained HTML file, no backend, no signup. All data lives in your browser's localStorage.

## What it does

- **Today's doses** — a Morning / Afternoon / Evening / Night timeline. Tap **Taken** the moment you swallow a dose; MedKit counts the pill down and keeps your streak honest. A dose turns amber when due and terracotta when more than 2 hours late.
- **The cabinet** — every medicine with strength, purpose, schedule, pills left, days of supply, and expiry. One-tap restock (+30 pills), edit and remove.
- **Three profiles** — Me, Amma and Achan, each with their own medicines, doses and streak. Switch with one tap.
- **Adherence & alerts** — a 7-day adherence chart, 7-day adherence %, day streak, doses missed, plus refill alerts (10 days of supply or less) and expiry alerts (within 90 days).
- **Add a medicine** — name, strength, purpose, pills per dose, pills in stock, expiry date, and up to four daily times (Morning 8:00 AM, Afternoon 1:00 PM, Evening 6:00 PM, Night 9:30 PM). Leave all times unticked for "only when needed".
- **Good to know** — six plain-language guides: missed a dose, reading expiry dates, storing medicines, finishing antibiotics, travelling with medicines, before/after food.
- **Copy my summary** — a plain-text summary of every profile's doses, stock and expiry, ready to paste into a message to a doctor or family member.
- **Sample data** — a small family cabinet is loaded so you can see how it works; remove it with one tap. Your own medicines are never touched by "Remove samples". Two-tap erase-all for a fresh start.

## Sample data (clearly labelled, removable)

- **Me:** Vitamin D3 1000 IU (morning, 28 left), Omega-3 1000 mg (night, 20 left, expires in 42 days), Paracetamol 650 mg (only when needed, 10 left).
- **Amma:** Thyroxine 50 mcg (6:30 AM, before food), Metformin 500 mg (twice daily), Calcium + D3 (afternoon).
- **Achan:** Amlodipine 5 mg (9 pills left — refill flag), Atorvastatin 10 mg (night).

## Design

Warm editorial palette (ivory paper, espresso ink, bronze, amber, terracotta) with Fraunces + Inter, a full-screen cinematic intro (tap to skip, quick version on return visits), a 3-step onboarding coach, Ken Burns photography, and inline SVG icons throughout. No emojis.

## Files

- `index.html` — the whole app (single file)
- `medkit-hero.webp`, `medkit-flatlay.webp` — photography
- `qa-test.js` — headless jsdom QA (78 assertions)
- `favicon.svg`, `.nojekyll`, `LICENSE`, `MANIFEST.txt`, `404.html`, `robots.txt`

## QA

- 78/78 headless jsdom assertions pass (`node qa-test.js`)
- `node --check` clean on the app script, zero uncaught JS errors
- Hand-verified seed numbers: Me 1 of 2 doses taken (50%), Amma 4 of 4 (100%), Achan 1 of 2 (50%); 7-day adherence Me 86%; streaks Me 3, Amma 2, Achan 0; Amlodipine 9 days of supply (refill flag); Omega-3 expires in 42 days; Calcium + D3 expires in 68 days.
Live verification: 9 Dec 2026 — live file byte-identical to local index.html (61,803 bytes), renders with both photos.

## Privacy & safety

MedKit is a reminder and record-keeping tool, not medical advice. Always follow your doctor's prescription and your pharmacist's guidance. Nothing leaves your device.

## License

MIT.
