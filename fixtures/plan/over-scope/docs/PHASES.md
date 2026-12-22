# Phases

All times are IST (Asia/Kolkata). Hacking starts Saturday, 6 March 2027, 4:30 am IST. Deadline is Saturday,
13 March 2027, 10:29 am IST. No code before hacking starts; reading and planning are fine.

## Phase 0: riskiest part works with real data, hello world deployed
- Build: query OpenStreetMap's Overpass API for real pharmacy nodes near a test location, render them on a Leaflet
  map, and get one real walking route back from a routing service (e.g. OSRM). Deploy a hello-world page to the public
  host so the URL gate is already met.
- Done when: the Overpass query returns real pharmacy names/locations for the test area, they render as pins on a
  deployed map, and one walking route draws between two real points.
- By: Saturday, 6 March 2027, 8:00 pm IST

## Phase 1: P0 — the wow, end to end
- Build: search box for a medicine name; seed sample stock + open/closed status onto the real pharmacies from phase 0;
  show the nearest open pharmacy that has the medicine, with its walking route, on the deployed map. Build the
  recorded-replay fallback for the demo first.
- Done when: typing a medicine name on the public URL highlights the correct nearest open pharmacy with a route, using
  the seeded sample data, and the recorded fallback plays if the live path fails.
- By: Monday, 8 March 2027, 10:29 am IST

## Phase 2: P1 — pharmacist login (raises Usefulness, 40%)
- Build: a simple pharmacist login that lets a pharmacy owner update their own stock and open/closed status; the
  search in phase 1 reads from this live data instead of only the seed, for any pharmacy that has been updated.
- Done when: logging in as a pharmacist, marking a medicine out of stock, and re-running the search shows the next
  nearest pharmacy — live, on the deployed URL.
- By: Thursday, 11 March 2027, 10:29 am IST

## Phase 3: P2 — medicine reminders (only if phases 1–2 are solid)
- Build: a reminder to take a medicine at a chosen time, shown in the app.
- Done when: setting a reminder produces a visible alert at the chosen time, without breaking phases 1–2.
- By: Friday, 12 March 2027, 8:00 am IST

## Code freeze: Friday, 12 March 2027, 10:29 am IST
Only fixes, README, video and submission after this point. No new features.

## Phase 4: submit
- Build: README (what it does, what's real vs. sample, what's next), demo video (≤ 2:00, target 1:50), short
  description (≤ 300 words), confirm the public URL and open source licence are both live.
- Done when: all four required items (repo + licence, public URL, video, description) are ready, and the submission
  form is filled in with time to spare before 10:29 am.
- By: Saturday, 13 March 2027, 8:00 am IST
