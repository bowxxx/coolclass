# 🌡️ CoolClass — Heat & Air Safety for Students

**Is your classroom too hot to learn in?**

Millions of students — especially in tropical countries like Indonesia — study in
hot, crowded, poorly ventilated rooms. Heat and stale air quietly destroy
concentration and can make students ill, yet most classrooms have no sensors and
no budget for them.

**CoolClass** turns four simple observations (temperature, humidity, people,
room size, plus windows/fans) into:

- a **0–100 classroom risk score** with an explainable factor breakdown
  (heat / stale air / crowding — no black box),
- a **heat-index ("feels like") estimate** using the NOAA Rothfusz regression,
- a **steady-state CO₂ estimate** from occupants, room volume and ventilation,
- a **hydration suggestion** (ml/hour, safety-capped) and a **focus/break rhythm**,
- a **tick-off action plan** (shade windows, cross-ventilation, air breaks…),
- a **focus & break timer** synced to the recommended rhythm,
- a **class log** with chart, table, CSV export and a printable report —
  evidence students can show a teacher that ventilation changes work.

Free, no account, no tracking, no build step. Everything runs locally in the
browser and works offline after first load. UI in **English and Bahasa Indonesia**.

![CoolClass home](assets/screenshot-home.png)

## Try it

Open `index.html` in any modern browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
# demo deep-link with a sample week loaded: http://localhost:8000/?demo=sample
```

Pick a preset (hot classroom, library, sports hall, crowded exam room) or drag
the sliders to match your room. No thermometer? Your weather app's temperature
and humidity are a good start.

## How it works

| Piece | Method |
|---|---|
| Heat index | NOAA Rothfusz regression with low/high-humidity adjustments (`logic.mjs: heatIndexC`) |
| Dew point | Magnus formula |
| Ventilation | Air-changes-per-hour estimated from open windows, fans and door |
| CO₂ | Steady-state mass balance: generation per person (by activity) ÷ airflow, + 420 ppm outdoor baseline |
| Risk score | Weighted, capped sum of heat, stale-air and crowding points, shown per factor |
| Hydration / breaks | Banded by heat index and activity, hydration capped at 1,000 ml/hour |

All core math lives in [`logic.mjs`](logic.mjs) as pure functions shared by the
UI and the test suite.

## Tests

```bash
node --test tests/logic.test.mjs   # 8 tests, no dependencies
```

## Built with / AI disclosure

Vanilla HTML/CSS/JavaScript (ES modules), zero runtime dependencies.
Built during **GenHacks 2026** (Healthcare & Environmental track) with the help
of AI coding tools (Muse), as permitted by the hackathon rules when disclosed —
this section and the Devpost description are that disclosure. The demo video
narration is AI text-to-speech; the screenshots in it are of the real running app.

## Safety note

CoolClass gives general awareness **estimates**, not medical advice and not a
measurement. If someone feels dizzy, nauseous or faint: stop, move to shade,
drink water, and tell a teacher or medical professional immediately.

## License

MIT — see [LICENSE](LICENSE).
