# SafeTrail

[![ci](https://github.com/pajiala99/BIOS-SafeTrail/actions/workflows/ci.yml/badge.svg)](https://github.com/pajiala99/BIOS-SafeTrail/actions/workflows/ci.yml)

> **First place, BIOS 2026 hackathon** (Thapar Institute, Patiala) · [see the certificate](docs/certificate-bios-2026.jpg)

SafeTrail warns people on treks, pilgrimages and national park roads before they walk into danger, keeps their SOS safe
when there's no signal, and gives responders one clear picture.

<p align="center">
  <img src="docs/screenshots/phone/10-landslide-alert.png" alt="Phone: a full-screen landslide warning with a button that shows the safe way back" width="23%">
  <img src="docs/screenshots/phone/13-sos-pending-offline.png" alt="Phone: an SOS saved on the phone while there is no signal" width="23%">
  <img src="docs/screenshots/phone/14-sos-received.png" alt="Phone: the same SOS after the server received it" width="23%">
  <img src="docs/screenshots/phone/15-help-acknowledged.png" alt="Phone: help acknowledged by a responder" width="23%">
</p>
<p align="center"><sub>A landslide warning, an SOS waiting for signal, the same SOS received, and help acknowledged.</sub></p>

<p align="center"><img src="docs/screenshots/laptop/21-grouped-incident.png" alt="Responder view: four SOS calls between Bhimbali and Linchauli grouped into one incident with 13 people and 2 injury reports" width="90%"></p>
<p align="center"><sub>The responder's view: four SOS calls became one incident. Code counts the people, and the AI only writes the summary.</sub></p>

## What it does

**On the tourist's phone, with or without signal**

- **Warns before a danger zone,** full screen, with the safe way back. The zones are stored on the phone.
- **Keeps the SOS.** It's saved on the phone first, retried every 10 seconds and the moment signal returns, and offered as
  an SMS after two minutes.
- **Carries what a trek needs offline:** a safety briefing in the tourist's language, a phrasebook, help points, and a
  signed pass that a checkpoint can verify without a network.
- **Speaks English and Hindi.** Switch at any time, also during a trip: the screens, the safety pack and the warnings
  follow.
- **Tells the family how the trip is going,** never where the person is.

**For responders**

- **One incident instead of many calls.** SOS calls close together in place and time are grouped, with exact counts.
- **A live map** of zones, crowds, quiet tourists and the weather on each section. Weather only suggests a danger zone;
  an officer publishes it.
- **"Are you safe?" checks** for everyone in an area, with a live tally of the answers.
- **A signed log.** Every step is hash-chained and signed, so a later edit shows.

**The AI only writes and translates.** Alerts, SOS, grouping, counts and priorities are plain code, and they keep working
with the AI switched off.

## How it fits together

```mermaid
flowchart TB
  P["<b>Tourist's phone</b><br/>zones, SOS queue, pass"]
  S["<b>Server</b><br/>rules, grouping, signed log"]
  R["<b>Responder's view</b><br/>live map, incidents"]
  G["<b>AI gateway</b><br/>budgets, exact cache"]
  P <-->|"SOS up, alerts down"| S
  S <-->|"incidents, zones"| R
  S <-.->|"writing jobs"| G
```

The dotted line is the AI. Everything on the solid lines works without it.

**Built with** FastAPI, SQLModel and SQLite on the server; React, TypeScript, Tailwind CSS and MapLibre in a web app that
installs on the phone and works offline; Ed25519 signatures for the passes and the log.

## Measured

The challenge was "Ship It Lean: AI apps on a budget", so the cost of the AI is measured. One simulated day, 100 trips and
40 SOS calls in 9 emergencies, with notes in English, Hindi and Assamese:

| | Naive design | SafeTrail, first day | SafeTrail, repeat day |
|---|---|---|---|
| Tokens that reached the AI provider | 209,266 | 56,459 | 10,102 |
| AI cost per trip | 15.9 paise | 3.1 paise | 0 |
| AI cost per emergency | not comparable | 10.0 paise | 6.3 paise |
| Jobs that fell back to standard text | 41 of 161 | 0 of 56 | 0 of 56 |
| People counted correctly | 100% | 100% | 100% |

Costs are token counts at Google's list price: what the work would cost on a paid key, not a bill. The naive run hit the
free key's limits, so its real cost is higher than shown. The method, the caveats and a fourth set-up are in
[docs/BENCHMARK.md](docs/BENCHMARK.md).

On every push, CI runs 86 backend tests and 7 frontend tests, and checks that no AI call bypasses the gateway and no key
was ever committed.

## Run it (one origin, one port)
Clone into a **short path** (Windows: `C:\Users\<you>\safetrail`).

**macOS / Linux, one command:** `bash scripts/run_local.sh` (checks Python 3.10+ and Node 22.12+, builds, installs, starts http://localhost:8000 and opens the browser). Windows:

```bash
cd frontend
npm install
npm run build
cd ../backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn app.main:app --port 8000
```
Open `http://localhost:8000`. (macOS/Linux: `.venv/bin/python`.)

- **AI on:** copy `.env.example` to `.env` (repo root), add the Prune keys and the two model names. Without them every AI feature uses its standard text and everything else works.
- **Phones:** on macOS or Linux, `bash scripts/run_phones.sh` starts a tunnel and the app together and prints the links (needs `cloudflared`). On Windows, run a tunnel (`cloudflared tunnel --url http://localhost:8000`), put the https URL in `PUBLIC_URL`, restart. Geolocation needs https.
- **SOS by SMS (optional):** set `SOS_SMS_NUMBER` (the number tourists text) and `SMS_WEBHOOK_SECRET`, then point an SMS gateway (for example an Android SMS-gateway app on the demo phone, or Twilio) at `https://<tunnel>/api/sms/inbound?secret=<SMS_WEBHOOK_SECRET>`. It accepts JSON `{"from", "text"}` or a form post with `From`/`Body`. The app's coded SOS SMS is parsed without AI; free text from a registered phone becomes an SOS at once and the `sms_parse` AI job only fills in unknown details; texts from unknown numbers go to responders as call-back requests.
- **Frontend dev mode:** `npm run dev` in `frontend/` (port 5173, proxies `/api` to port 8000).

## Try it in five minutes
One laptop is enough: no phone, no keys. The route, the red zone and the rescue team are simulated.

1. Open `http://localhost:8000/r` and log in as responder (PIN 2468). In a second tab open `/j`, tick the box, then tap
   **Join the trail** and **Open map**. That tab is the tourist's phone.
2. Tap **Simulate walking into CSED**. The phone counts down the metres to the red zone, then the full-screen warning
   comes up. **Show safe way back** leads out of it.
3. Hold **SOS**, choose **Injured** and **Just me**, and tap **Send SOS**. The incident appears in the responder's tab:
   open it and tap **Accept**. The phone now says "Help acknowledged".
4. Stop the server (Ctrl+C) and send another SOS. It waits on the phone as "Pending transmission". Start the server again,
   and it goes out by itself.
5. In the phone's tab, look at the **Safety pack**, at **Family** (what relatives see, never the location), and switch to
   **हिंदी**.

## Screens
| URL | Who | What |
|---|---|---|
| `/` | Tourist | Start a trip, or continue one |
| `/j` | Judge | One-screen join onto the hall demo route |
| `/t` | Tourist | Map, zone alerts, crowd warnings, SOS, safety pack, signal tools, pass, family link |
| `/f/<token>` | Family | Trip status only, never location |
| `/r` | Responder (PIN) | Live map, incidents, draw zones, safety checks, verify passes, AI & cost |
| `/jr` | Judge as responder (PIN) | Simple incident queue with Accept |
| `/stage` | Projector (PIN) | Live map, join QR, headline counter, confetti on Accept, round recap, Routing River, Break-it board |
| `/stage/control` | Presenter (PIN) | Next round, landslide here, crowd surge, safety check, budget stress test, reset |
| `/break` | Judges | Try 8 real abuse tricks and see what catches them |
| `/benchmark` | Everyone | R1–R4 cost per trip and per emergency, measured (after `scripts/benchmark.py`) |
| `/c/<id>` | Tourist | Checkpoint QR: confirms your location precisely |

Demo PINs: `RESPONDER_PIN` (default 2468) and `PRESENTER_PIN` (default 1357) in `.env`.

## The safety rule: the AI is never in the emergency path
These work with Prune switched off, over budget or unreachable: zone alerts, crowd detection, SOS saving, sending and receiving, SOS grouping and counts, check-ins, quiet-tourist detection, pass checks, the signed event log and the family link. They are plain code; the alerts and the SOS queue run on the phone.

The AI only writes and translates: safety packs, zone warnings, incident reports, cluster summaries and copilot steps. Every AI feature has a fixed standard text that's used when the AI can't be, and the UI labels it "Standard text". Priority is set by rules, never by the AI. A suspicious note becomes a flag on the incident; an SOS is never blocked.

## How every AI call goes through Prune
All LLM calls are made on the server, by one module (`backend/app/ai/prune_client.py`), to one base URL (`PRUNE_BASE_URL`, default `https://api.withprune.com/v1`), non-streaming `chat.completions` only. `scripts/check_no_direct_calls.sh` fails if any other code calls a provider directly, imports an AI SDK, or if a key is committed.

**Headers on every call:**

| Header | Value |
|---|---|
| `X-Prune-Run-Id` | one run per AI job, e.g. `pack_kedarnath_hi_senior_v1`, `adv_<zone>`, `inc_<incident>_<n>`, `clu_<incident>_<n>`, `cop_<incident>_<n>`, plus a random suffix, because Prune remembers a stopped run for good |
| `X-Prune-Run-Budget-Usd` / `X-Prune-Max-Steps` | the job's budget and step limit (below) |
| `X-Prune-Feature-Id` | `pack`, `advisory`, `report`, `cluster`, `copilot`, `sms_parse`, `permit` or `repair` |
| `X-Prune-Customer-Id` | `route_<route_id>`, so Prune's dashboard shows cost per route |
| `X-Prune-Cache` | `exact` (`PRUNE_CACHE_MODE`), never semantic. Every call also sends `X-Prune-Max-Cache-Error: 0` and a fingerprint of the request in the system prompt: without both, `exact` returned one incident's summary for another (`docs/DECISIONS.md`, 28) |
| `X-Prune-Model-Policy` | `balanced` (`PRUNE_MODEL_POLICY`) |
| `X-Prune-Injection` | `detect` (`PRUNE_INJECTION_MODE`): a signal becomes a flag, never a block |

**Keys:** provider keys live only in Prune's vault. `.env` (never committed) holds two Prune keys: `PRUNE_API_KEY` (ops, with a daily spend cap set in the Prune dashboard) and `PRUNE_PUBLIC_API_KEY` (the Break-it round: small cap, kept on `MODEL_SMALL` by the app, plus a local cap `PUBLIC_BUDGET_USD`). Nothing secret is in the frontend bundle.

**Three budget layers:**
1. **Our governor** estimates each call before sending it. If it won't fit the job's budget, LARGE drops to SMALL, or the job uses standard text. Budgets per job (`backend/app/config.py`): pack $0.03, advisory $0.005 per language, report $0.02, cluster summary $0.03, copilot $0.01, SMS parse $0.003, permit card $0.004.
2. **Prune's run guard** enforces those budgets and step limits per job (`X-Prune-Run-Budget-Usd`, `X-Prune-Max-Steps`). A 429 `run_budget` is never retried: the job uses standard text.
3. **Prune's key caps** are the outer wall: a daily spend cap on each key.

Errors: Prune's fail-closed 503s are retried once after `Retry-After`; rate-limit 429s pause AI for 20 s; a 402 plan limit turns AI off until restart. Alerts and SOS never wait for any of this.

## How cost per trip and per emergency are computed
Every cost on screen is Prune's own `cost_with_prune_usd` from the stored response metadata (`LlmCall` table). If Prune didn't return a cost, the screen shows n/a, never a guess. Prune's Gemini costs leave out output tokens, so `docs/BENCHMARK.md` also gives the cost from Google's token counts at Google's list price. Those are the figures to quote.
- **Cost per monitored trip** = cost of all `pack`, `advisory` and `permit` calls ÷ trips started (simulated stage dots excluded).
- **Cost per emergency** = cost of all `report`, `cluster`, `copilot` and `sms_parse` calls ÷ incidents (incidents merged into another one excluded).
- A repair call counts toward the feature of the job it repaired. Prune's `cost_without_prune_usd` is always labelled "Prune estimate (list price)".

## Benchmark method
`scripts/benchmark.py` runs one simulated scenario (`backend/seed/scenario/`: 500 trips on the seeded routes, 6 zones, 40 SOS in 3 clusters and 6 singles, notes in English, Hindi and Assamese, 4 of them injection attempts) through four configurations, in its own database:

| Run | What it does | Prune headers |
|---|---|---|
| R1 Naive | MODEL_LARGE for everything, one personalised pack per trip, a cluster summary after every SOS, no budgets | policy off, cache off |
| R2 SafeTrail, no Prune optimisations | full design: packs per route, language and profile; templates; refresh limits; budgets | policy off, cache off |
| R3 SafeTrail + Prune (cold) | full design with a fresh nonce in the prompt | policy balanced, cache exact |
| R4 SafeTrail + Prune (warm) | R3 again with the same nonce: a second day on the same routes | policy balanced, cache exact |

R1 → R2 is the saving from SafeTrail's design, R2 → R3 from Prune's routing and optimisations, R3 → R4 from Prune's exact cache. It also measures count accuracy (must be 100%: counts are computed), the invented-fact rate (answers the validators rejected), injection recall, standard-text fallbacks and latency. Results go to `docs/BENCHMARK.md` and the `/benchmark` page, with run ids and timestamps.

The recorded run used `--trips 100` with every tier on `gemini-3.1-flash-lite`, because the free key's large model quota ran out. So R1 there is a low estimate, and Prune routed nothing. `docs/BENCHMARK.md` opens with what can be trusted.

## Phase 2: Digital Tourist ID (simulated)
A tourist opens **Pass → Link your permit**, picks Foreign or Indian visitor and enters the document they already have. A **simulated registry** (`backend/seed/mock_registry.json`, fake numbers) stands in for the e-Visa, e-ILP and yatra systems. The number is hashed at once; only its last 4 characters are kept, and it never reaches the AI. The pass is re-signed with the permit type, dates and the restricted zones it allows, so phones and checkpoints apply it offline: the phone alerts "Not permitted for your pass" in a restricted zone the permit doesn't cover, and the responder's **Verify pass** has "Checking entry to …", an offline revocation list and **Revoke pass**. "What your permit allows" is written in the tourist's language through Prune (`permit` feature, cached per permit type and language) or shown as the official text.

Demo numbers (all fake): e-Visa `EV2026IN0042137` (Sikkim RAP: not beyond Yumthang) · DigiLocker `DL-SK-NS-2026-1129` (Indian North Sikkim permit: Zero Point road allowed) · Yatra `UK-YATRA-2026-551023` (Kedarnath) · Passport `Z1234567` (Corbett Dhikala) · expired e-Visa `EV2025IN0007788` · Aadhaar: last 4 digits only, self-declared, never a permit.

## Tests
```bash
cd backend && .venv\Scripts\python -m pytest -q
cd frontend && npm test
bash scripts/check_no_direct_calls.sh   # no direct AI calls, no keys (also: python scripts/check_no_direct_calls.py)
python scripts/smoke_test.py      # against a running backend
python scripts/prune_check.py     # once, after the Prune keys are in .env
python scripts/benchmark.py --trips 100   # R1-R4, writes docs/BENCHMARK.md
```

## Documents

| Document | What is in it |
|---|---|
| [SPEC.md](docs/SPEC.md) | What we set out to build |
| [DECISIONS.md](docs/DECISIONS.md) | Where we chose differently, and why: 61 decisions, bugs included |
| [CONTRACT_CHANGES.md](docs/CONTRACT_CHANGES.md) | How the API differs from the spec |
| [BENCHMARK.md](docs/BENCHMARK.md) | Every measurement, and which ones to trust |
| [PRUNE_FIELDS.md](docs/PRUNE_FIELDS.md) | What the AI gateway really returns |
| [docs/pitch/](docs/pitch/) | The pitch decks and a 75-second walkthrough video |

## Team

Hardik Pajiala ([@pajiala99](https://github.com/pajiala99), top contributor), Gaurvit Joshi
([@gaurvit06](https://github.com/gaurvit06)), Aniket Raj and Khushi Dangi, with Claude as the AI pair programmer.

The team built SafeTrail in [gaurvit06/Safetrail](https://github.com/gaurvit06/Safetrail). This is Hardik's showcase copy:
the team's app up to commit `a8f7d30`, with its full history, plus the result, CI, tidier documents and later work: updated
packages, all of the tourist's screens in Hindi, and a responder screen that fits a phone.

---

**Hardik Pajiala** · [LinkedIn](https://linkedin.com/in/hardik-pajiala) · [Portfolio](https://pajiala99.github.io) · [GitHub](https://github.com/pajiala99)
