# GenHacks 2026 — CoolClass submission pack (ready to paste)

**Deadline: 26 Dec 2026, 5:00 PM Eastern Time = 27 Dec 2026, 05:00 WIB (Sunday).**
Submit early — late submissions are not judged.

## Verified rules (checked 19 Dec 2026)

- Official page: https://genhacks-open.devpost.com/?ref_content=default&ref_feature=challenge&ref_medium=portfolio
- Official rules: https://genhacks-open.devpost.com/rules
- Free (tickets 0 CAD), virtual, for students age 13+ at any level of school,
  any country except Devpost's standard exceptions (Indonesia is not excluded
  in the rules text). Companies/professional organisations cannot enter.
- Solo or team of any size. Project must be **new**, started after 1 Nov 2026.
- Open-source libraries, APIs, templates and **AI tools are allowed if listed
  in the project description** (disclosure is in the text below).
- Tracks: Healthcare & Environmental · Robotics & IoT ·
  AI, Agentic Systems, Cybersecurity, and Dev Tools · Open.
  **CoolClass → Healthcare & Environmental.**
- Must submit: project page (name, what it does, how built, tools) ·
  demo video ≤ 3 min on YouTube/Vimeo with embedding on, showing it working ·
  link to code (public GitHub repo) · chosen track · every team member added.
- Prizes: CAD 1,050 cash total (1st CAD 500, 2nd CAD 200, 3rd CAD 150,
  CAD 50 per track winner) + sponsor credits/licenses. Judging: Impact 25%,
  Technical execution 25%, Creativity 25%, Presentation 25%.

## Checklist for parent (live browser) — do in this order

1. **GitHub repo (public):** `gh` CLI on this machine is NOT logged in, so use
   the browser as GitHub **bowxxx**: create public repo `coolclass`
   (no README/gitignore — repo already has them), then push the local repo:
   ```bash
   cd ~/workspace/genhacks
   git remote add origin https://github.com/bowxxx/coolclass.git
   git branch -M main
   git push -u origin main
   ```
   Verify the repo page loads logged-out and README + screenshot render.
   Optional but recommended: enable GitHub Pages (Settings → Pages → main / root)
   so judges get a live demo at `https://bowxxx.github.io/coolclass/`
   (verify it actually loads before pasting that URL anywhere).
2. **Video upload:** upload `assets/coolclass-demo.mp4` (76.6 s, 1280×720) to
   YouTube as **Public or Unlisted** (embedding must stay ON — default).
   Title: `CoolClass — Heat & Air Safety for Students | GenHacks 2026 demo`
   Description: paste the tagline + repo URL + "Narration is AI text-to-speech;
   screenshots are of the real running app."
   Account: whichever YouTube account parent/Krilin designates — confirm the
   owning account before uploading, do not assume.
3. **Devpost registration:** open the official page above, log in as Devpost
   **bowxxx** (email krilinnn555@gmail.com), click **Join hackathon**, confirm
   registered as solo student. STOP and report if it asks for payment, card,
   face-KYC or wallet (it should not — entry is free).
4. **Create project** on Devpost, paste fields below, upload
   `assets/screenshot-home.png` + `assets/screenshot-log.png` as gallery images,
   add video URL, repo URL (and Pages URL only if verified live), choose track
   **Healthcare & Environmental**, add bowxxx as the (only) team member.
5. **Final submit only with Krilin's explicit approval**, well before
   27 Dec 2026 05:00 WIB. Screenshot the submitted confirmation.

## Paste-ready Devpost fields

**Project name:** CoolClass — Heat & Air Safety for Students

**Tagline:** Is your classroom too hot to learn in? CoolClass turns four simple
observations into a heat-stress score, a stale-air estimate, and a concrete
plan for water, ventilation and breaks — free, offline, no sensors.

**Built with:** HTML, CSS, JavaScript (ES modules), Node.js test runner,
NOAA Rothfusz heat-index regression, localStorage, Canvas

### Inspiration
In Indonesia and across the tropics, students routinely study in classrooms at
33 °C with 78% humidity, 36 people, and two windows open. Heat and stale air
silently destroy concentration and can make students ill — yet most schools
have no sensors and no budget for them. We asked: how much safety can we get
from the phone already in a student's pocket?

### What it does
CoolClass takes temperature, humidity, people, room volume, windows and fans,
and computes a 0–100 classroom risk score with an explainable breakdown
(heat / stale air / crowding), a heat-index "feels like" temperature, an
estimated CO₂ level, a safety-capped hydration suggestion, and a focus/break
rhythm. It then generates a tick-off action plan (shade windows, cross-
ventilation, air breaks, drink water), runs a focus/break timer synced to the
recommended rhythm, and keeps a class log with chart, CSV export and a
printable report — evidence students can show a teacher that opening windows
actually worked. Presets cover a hot classroom, library, sports hall and
crowded exam room. The UI works in English and Bahasa Indonesia, offline,
with no account and no tracking.

Example (hot-classroom preset, real output): risk **70/100 (high)**, feels like
**47.2 °C**, estimated CO₂ **1,775 ppm**, drink **~790 ml/hour**, study
**15 min focus / 15 min break**.

### How we built it
Vanilla HTML/CSS/JavaScript with zero runtime dependencies. All core math is in
`logic.mjs` as pure functions shared by the UI and tests: NOAA Rothfusz
heat-index regression with humidity adjustments, Magnus dew point,
air-changes-per-hour from openings/fans, and a steady-state CO₂ mass balance
(generation per person by activity ÷ ventilation airflow). 8 automated tests
(`node --test`) cover the formulas, presets and score bounds.

### Challenges we ran into
Making estimates honest: CO₂ and heat figures are modelled, not measured, so
the UI labels them as estimates, shows the factor breakdown instead of a black
box, caps hydration advice, and carries a clear "not medical advice" warning.
Balancing a rich feature set with a zero-dependency page that loads instantly
on a cheap phone.

### Accomplishments that we're proud of
A complete, tested, bilingual tool a real class can use tomorrow morning for
free — including the class log that turns "the room feels pengap (stuffy)"
into charted evidence a teacher can act on.

### What we learned
Steady-state ventilation math is surprisingly powerful: a few windows and a
door change estimated CO₂ more than any gadget. Designing for low-end phones
and offline use shaped every choice.

### What's next for CoolClass
Optional low-cost sensor import (CSV from a CO₂ meter), a school leaderboard of
safest classrooms, and more languages.

### AI tools disclosure (required by GenHacks rules)
Built during GenHacks with AI coding assistance (Muse). Demo-video narration
is AI text-to-speech; all screenshots are of the real running app. No other
templates, APIs or datasets were used.
