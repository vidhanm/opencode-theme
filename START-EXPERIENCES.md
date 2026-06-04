# Terminal Difference — Start Experience Design

> Designing the first 30 seconds. From "I changed a config" to "I forgot I was in a terminal."

This document captures the full design ladder for **start experiences** in an opencode TUI theme system, framed by Brian Chesky's 11-star experience framework. The north star is: *a theme is not a palette. A theme is a world the user can live in for a session. The terminal is the canvas. The agent is a character. The user is the protagonist. Code is the quest. Errors are dramatic events. Success is a victory. Time passes. The mood shifts. Easter eggs are hidden. The world has lore.*

Throughout this doc, **Gotham / Batman** is used as the running example. The ladder generalizes to any theme (see the "Generalization" section near the end).

---

## 0. Premise — what the "start experience" is

The first 30 seconds are the densest 30 seconds in any product. That's where the user unconsciously decides whether they're *using a tool* or *living in a world*. For a TUI theme, those 30 seconds have to do three things at once:

1. **Teach the system** — what is a theme, what does `/themes` do, how do I switch.
2. **Sell the world** — make me *want* to stay, not just tolerate.
3. **Erase itself** — get out of the way so the user can work.

Most theme systems do (1) badly, skip (2) entirely, and do (3) too aggressively. The 11-star version inverts the order — sells first, teaches by immersion, and only then steps aside.

We design the moment a user lands in a theme for the first time. Sub-moments covered:
- **First install** — user just dropped a `*.json` in their themes folder, never opened `/themes`.
- **First gallery visit** — user opens `/themes` for the first time.
- **First theme selection** — user picks a theme; the cinematic transition.
- **First session** — the chat loads, the agent is "in world" for the first time.
- **First idle moment** — what does the world do when the user stops typing.
- **First error / first success** — how the world reacts to events.
- **First run ever** — the opening sequence and Case Zero tutorial.
- **Returning user** — what they see on day 7 vs day 1.

---

## 1. The 12-Layer Vertical Stack

A theme is a stack of layers, from cheap to deep. The current `batman.json` covers **layer 1**. Kawaii covers layers 1, 4, 6, 7, 9, 10. The 11-star version lights up all 12.

| #  | Layer                              | Current batman.json | Kawaii        | 11-star peak                                                                 |
|----|------------------------------------|---------------------|---------------|------------------------------------------------------------------------------|
| 1  | **Palette** — color tokens         | done                | done          | done                                                                         |
| 2  | **Box-drawing vocabulary**         | no                  | yes (rounded) | yes (gothic arches, art-deco, ASCII)                                         |
| 3  | **Typography contrast**            | no                  | partial       | yes (slab/condensed/serif fallback per theme)                               |
| 4  | **Mascot / reactive avatar**       | no                  | yes (cat)     | yes (bat-signal pulses, bat flits on success)                                |
| 5  | **Ambient motion**                 | no                  | yes (sparkles)| yes (rain, swooping bats, neon flicker, fog)                                 |
| 6  | **Vocabulary overrides**           | no                  | yes ("anomaly") | yes (full lexicon: status, tools, errors, success)                         |
| 7  | **Agent voice** (style guide)      | no                  | yes (kaomoji) | yes (full persona, signature, catchphrases)                                  |
| 8  | **Sidebar worldbuilding**          | no                  | yes           | yes (case files, "Gotham Gazette", "Kawaii Friends list")                    |
| 9  | **Themed syntax highlighting**     | partial             | yes           | yes (bat-yellow keywords, pastel kawaii rainbow, sepia noir)                 |
| 10 | **Themed chrome text**             | no                  | yes           | yes (full re-skin of every label)                                            |
| 11 | **Code-aware easter eggs**         | no                  | no            | yes (token-pattern triggers; reactive syntax by file type)                   |
| 12 | **World state & memory**           | no                  | partial       | yes (case counters, streaks, "the night deepens" over time)                  |

**The thesis:** a real theme is a 12-layer system. A recolor is layer 1. We ship 8-9 of these in v1, and the schema should make all 12 *possible*.

---

## 2. The ladder — five tiers of start experience

### 1-star — *"I changed a config"*

Open `/themes`. A list. Names and one-line descriptions. Click `batman`. The screen changes color instantly. No transition, no preview, no signal that anything happened beyond a CSS class swap. The prompt placeholder is still `>`. The status bar still says `Build · Nemotron 3 Ultra Free`. You have a *different palette*. That's it.

Worse than no theme. A theme that does nothing raises the question *"what's the point."*

---

### 5-star — *"Okay, that's a theme"*

`/themes` is a list with **mini cards** — a 5-line preview of what the theme looks like in-context. Pick batman. A 300ms **smooth fade** between palettes. The sidebar gets a "Gotham" label. The batman palette is applied. Nothing surprising, but nothing broken. The user leaves the gallery thinking *"yes, I picked a theme."*

This is what `batman.json` shipped today is *trying* to be. It just doesn't have the gallery, the preview, or the fade. The palette is the smallest piece of the work.

---

### 7-star — *"Oh, that was nice"*

This is the realistic v1 target. The first time a user picks batman, the following all happen, in this order, in under 5 seconds:

1. **A 1.5-second cinematic transition.** Not a fade. The bat-signal **swells from the bottom of the sidebar** — a stylized ASCII bat, two frames of growth, peak, hold. One **lightning flash** inverts the whole TUI for ~80ms (white text on black, then back). The new theme settles in. Compared to a CSS swap, this feels like a curtain rising.
2. **The mascot is alive in the sidebar.** A small bat-signal glyph (the iconic ellipse-with-bat) that **breathes** — two frames, ~400ms cadence, slow. When the agent is thinking, the signal pulses faster and brighter. On tool success, one frame of "wing spread" expansion. On error, the signal flickers.
3. **Vocabulary is themed everywhere you look.** The prompt placeholder reads `"What's the case, citizen?"`. The session title shows `CASE-gotham-7f3a` not `ses_16d0`. The model name label has a "🜂" prefix (alchemy-style sigil). The status bar reads `Wayne Manor · OpenCode Zen · High`. The first system greeting from the agent — a string the theme owns — says: *"Gotham. The night begins. State the case."*
4. **Themed code highlighting.** When the user pastes a snippet, keywords are bat-yellow, strings are jade, comments are slate-grey-hiding-in-shadow. The code *feels* Gotham.
5. **`/themes` is a place to linger.** Each theme gets a real preview card — a 6-line mini-render of the TUI in that theme, with the mascot, palette, and tagline. You can arrow-key through them, and the preview **animates** (the batman card shows a breathing bat-signal; the kawaii card sparkles).

The total: ~3KB of declarative data per theme, zero executable code, all client-side rendering. Shippable in a single sprint.

---

### 9-star — *"I'm going to tell someone about this"*

Everything in 7-star, plus these moments that move from "feature" to "memory":

**The opening sequence (first run only).** When the user launches opencode with the batman theme for the first time, the screen wipes to black. A 2-line **rain zone** starts falling in the ambient area — drops at ~6fps, light density. A typewriter-style line rolls in at the top of the chat area: *"Gotham. 11:47 PM. The bugs are out."* The bat-signal in the sidebar pulses. The prompt area lights up, blinking cursor, and the agent's first message is themed: *"Citizen. State the case."* Total runtime: ~4 seconds. After the first run, this sequence is skipped unless the user explicitly invokes `/intro batman` to replay it. The intro is the movie trailer; you only watch it once but it sets the tone forever.

**Tutorial as worldbuilding (also first run).** "Case Zero" — a pre-loaded first task: a small synthetic bug in a generated `vault.c` file. The agent walks you through fixing it, **all in voice** ("The vault's lock is broken. Find the seam."). The bat-signal pulses on every keystroke. A bat **swoops across the top of the screen** on the first successful tool call. The tutorial is over in 90 seconds, but you learned what the world is *for* — coding as detective work, not as a config swap.

**Code-aware reactivity from message one.** If the user's first prompt contains the word "fix" or "bug" or "refactor", the agent responds in a noir voice without being told. Themes observe prompts and adjust the voice's first response. (After the first turn, voice locks in for the session — no flicker.)

**Themed status panel.** The "Context / MCP / LSP" sidebar — but in batman, it's a **case file**. Tokens used is *"LEAKS — 35,839 / 1M"*. Cost is *"WAYNE ENTERPRISES LEDGER — $0.23"*. MCP servers are *"GADGETS — figma Connected, widotsh Connected"*. LSP is *"INFORMANTS — disabled"*. The panel reads as a dossier, not a debug output.

**`/memento` — save the moment.** A command that copies a beautiful ASCII frame of the current session to clipboard, framed in the theme's art. A batman memento: a case-file border, the case ID, the case's first message, the mascot, the time. People **post these**. They become the marketing.

**World bleed into the OS (small but huge).** The terminal's **tab title** becomes `🜂 CASE-gotham-7f3a · OpenCode`. The **cursor color** becomes bat-yellow. On macOS, the dock icon (if opencode is bundled that way) could pulse subtly. Tiny tells that say "you're in a world" even when opencode is one of ten tabs.

**Returning user delight.** On day 2, the world's "weather" continues from where you left off. The rain was light yesterday; today it's heavier — the night has progressed. A tiny line in the sidebar: *"Last case: vault.c — closed 4:23 AM, 1 day ago."* The world has **continuity**. Open the same case file by name, and the case file animates open in the sidebar.

---

### 11-star — *"I forgot I was in a terminal"*

Everything in 9-star, plus the moments that turn a tool into a *place*:

**The world has a clock.** At 3am, the rain is heaviest. At 6am, the bat-signal dims and the rain lightens. At noon, "the city is bright" and the palette shifts to a brighter "Wayne Tower by day" variant — same vocabulary, different lighting. The world *literally* has a day/night cycle. (Opt-in — some users hate that.)

**Other characters exist.** A tiny "Alfred" indicator in the status bar — a stoic ASCII face. Alfred occasionally drops a hint, themed: *"Sir, perhaps a unit test would be… prudent."* Once a session, on a long thinking phase, Alfred appears. He doesn't talk. He just looks concerned. He's an easter egg that becomes a feature. Over time, **Alfred learns your style**: if you never write tests, his hints nudge you. If you always do, he stays quiet.

**Easter eggs you find by living there.** Type "Joker" in the prompt — a single frame of glitch-inversion flashes the whole screen, then the agent responds *"Don't."* Type "Robin" — the prompt gets a chirpy yellow-green tint for the duration of the message. Type "Rachael" — a one-second pause, the rain stops, then the agent responds softly. Type "Batarang" — the cursor gets a tiny bat-shaped trail for 3 seconds. None of these are documented. They are **discovered**. They are why people make YouTube videos.

**Sound, opt-in.** A terminal-bell replacement. A batarang "thwip" on tool success, a thunder crack on error, a deep bat-symbol hum during long thinking. Users who hate sound get a **visual equivalent** — the screen flashes the same color the sound would have been, for the same duration. Sound off doesn't mean presence off; it means presence in a different sense.

**The theme bleeds into your work.** A `bat-commit` mode for git: when you commit from inside a batman session, the commit message is auto-tagged `[GOTHAM]`. When you exit, a "case closed" report is generated — a one-page ASCII case file, copy-to-clipboard or `/save case-report.txt`. The world's artifacts outlive the session.

**The world has a relationship with you.** "B." has worked 30 cases with you. B. notices you've been gone 2 weeks and greets you differently. B. gets terser when you're on a streak. B. develops running jokes. **Themes develop a relationship with the user** — not because of LLM memory, but because the theme file can ship a "long-running memory" of session-level signals (streaks, time-of-day patterns, common commands) and use them to inform the voice. A kawaii theme that has noticed you ship a lot of tests gets a *"✧ you shipped another one! that's 7 today ✧"* easter egg.

**The killer 11-star moment: contextual first contact.** You install opencode. You run it for the first time. You don't have a theme. opencode **looks at the moment**: it's 11:47 PM, your OS is dark mode, your project has the word "auth" in it. opencode says — once, just this once — *"It's 11:47 PM. You look like a Gotham kind of night. [tab to preview]."* You press tab. Your **actual file tree** is rendered in Gotham style — `package.json` is labeled "the package", `main.c` is "the source", `README.md` is "the dossier", `.env` is "the vault". The bat-signal pulses. The rain falls. The world layers over **your real work**, not a sandbox. You press enter. Gotham. Your work, in a world. **That's 11 stars.** You are no longer using a theme. The theme is using *you* as its protagonist.

---

## 3. The cinematic transition (the 1.5-second moment)

This is the most-replayed single moment in the system. It deserves its own design.

The transition is themed. Each theme picks one of these patterns, or invents its own:

| Theme       | Pattern                                              |
|-------------|------------------------------------------------------|
| Gotham      | Bat-signal swells from sidebar bottom + one lightning flash |
| Kawaii      | Sparkles converge inward, then a small "✧" blooms at center |
| Noir        | Typewriter rolls a "The night begins…" line, then rain fades in |
| Cyberpunk   | Glitch-in (2-3 frames of horizontal slice) + neon settle |
| Solar Drift | Sun dips below the status bar, palette shifts to night |
| Zen         | A single breath (one frame of color-dim, then restore) — the default calm |

**Rules for cinematic transitions:**

- **Length:** 1.0-2.0 seconds. < 1s feels like a flash; > 2s feels like a loading screen.
- **Skippable:** pressing any key during the transition aborts to the final state instantly.
- **No motion sickness:** never move large areas of the screen. Animations live in 1-2 designated zones (sidebar, ambient, prompt).
- **Determinism:** the same theme must always play the same transition. No randomness in v1.
- **Reduced-motion respect:** if the terminal signals `reduced motion` (or the user sets `prefersReducedMotion: true` in config), the transition collapses to a 200ms cross-fade.

---

## 4. The /themes gallery

The gallery is a place, not a list. Each theme gets a 6-line **preview card**:

```
┌─ Gotham ──────────────────────  ▶
│  The night is dark, and full of bugs.
│  ⬤ ⬤ ⬤ ⬤ ⬤ ⬤  ⬤ ⬤ ⬤ ⬤ ⬤
│
│       __
│      /  \   <- the bat, breathing
│     |o.o|
│      \__/
│
│  Press enter to enter Gotham.
```

Cards animate. Batman's bat breathes. Kawaii's sparkles twinkle. Noir's rain falls. Zen's card is still. The card is rendered with the **theme's own palette, mascot, and box-drawing vocabulary** — you see what you're picking.

**Gallery UX:**
- **Arrow keys** move between cards; the right pane **live-previews** the theme in a 12-line sandbox (a faux chat with one user message, one assistant reply, one tool call, and a status bar).
- **Enter** commits (with the cinematic transition).
- **`/`** opens an in-gallery search/filter (e.g., `/dark`, `/cozy`, `/noir`).
- **`?`** shows a one-line help.
- **`r`** random theme — the "surprise me" moment. The card flips through 3 random themes at ~100ms each, then settles. If you don't like it, press `r` again.
- **`m`** toggles "minimal mode" — cards drop the preview lines and become a faster-scrolling list.

---

## 5. The /intro command — replay the opening

Some users will want to feel the opening sequence again. Add `/intro <theme>` to replay the first-run cinematic. Some users will record it and post it. **Plan for this. It's free marketing.**

If a theme has no `intro` block, `/intro <theme>` is a no-op with a friendly message: *"This theme has no intro. Press enter to continue."*

---

## 6. The Case Zero tutorial (first run only)

The tutorial is **worldbuilding, not feature explanation**. The user never reads a tooltip. They are dropped into a heist.

**Setup:**
- The TUI auto-clones a small `vault-heist` directory into a sandbox (e.g., `~/.config/opencode/tutorials/vault-heist/`).
- The directory contains `vault.c` with a deliberate off-by-one bug, `tests/test_vault.c` that fails, and a `README.md` that's a one-paragraph "dossier" in noir prose.
- The session ID is `CASE-ZERO`.
- The sidebar shows the case file from the start.

**Walkthrough (90 seconds, paced by the agent):**

1. **0:00-0:08** — Opening sequence plays (rain, signal, *"Citizen. State the case."*).
2. **0:08-0:30** — The agent: *"There's a vault. A bug. The door is open and the gold is leaking. Open `vault.c`. I'll wait."* The user reads. The bat-signal pulses gently.
3. **0:30-1:00** — The user types something. It can be anything. The agent guides them toward looking at the file. *"Look at line 12. The lock says `i <= n`. But the vault is `n` wide. That's one too many turns of the key."*
4. **1:00-1:20** — The user types: *"fix it"*. The agent does, in voice. A **bat swoops across the top of the screen** on the first successful edit. Rain intensifies for one frame, then settles.
5. **1:20-1:30** — *"Run the test."* The user does. Tests pass. The status panel flashes jade for a half-second. The case file in the sidebar updates: `vault.c — closed 1:28 PM, 0 days ago`. The agent: *"Case closed. Welcome to Gotham."*

After Case Zero, the user is dropped into their actual project — but the world persists. The case-zero file tree can be removed (offered: *"Delete the heist? [y/n]"*) or kept as a sandbox.

**The point of Case Zero:** the user learned the theme's vocabulary (`vault`, `case`, `gadgets`, `informants`) by *using* it, not by reading a manual. The world is now legible.

---

## 7. The ambient zone — the 2-line stage

The ambient zone is a 2-row area at the top or bottom of the TUI, dedicated to themed motion. It is the single most visible "world is alive" signal.

**Modes (per theme):**

| Mode        | What it does                                                         | Best at low density |
|-------------|----------------------------------------------------------------------|---------------------|
| `rain`      | Vertical drops of `│╱╲` at ~6fps, light scatter, occasional splash   | drops every ~200ms  |
| `sparkles`  | Random `✧ ✦ · ˚ ✺` appearing and fading, slight drift                 | one sparkle / 2s    |
| `fog`       | Slow horizontal drift of `░▒▓` with low contrast                      | persistent          |
| `swoop`     | Occasional bat/bird silhouette that crosses the zone, ~3s traverse   | one every 60s       |
| `neon`      | A neon sign (`OPEN 24H`, `Wayne Enterprises`) that flickers subtly   | persistent          |
| `static`    | Nothing. A silent theme.                                             | n/a                 |

**Rules:**
- The ambient zone must be **optional and disableable** per theme (`ambient.enabled: false`).
- Density is **theme-controlled** (`0.0` to `1.0`) but the user can override with a global `--ambient-density` setting.
- The ambient zone must not interfere with text rendering. If the user is reading a long response, the ambient zone is **the only** thing that animates — the rest of the TUI is calm.

---

## 8. The mascot system

The mascot is a small ASCII character (3-6 lines) that lives in the sidebar or footer. It has **states**:

| State      | Triggered by                          | Behavior                          |
|------------|---------------------------------------|-----------------------------------|
| `idle`     | No activity for >5s                   | Slow breath, occasional blink      |
| `thinking` | Agent is reasoning                    | Pulse faster, look up/right        |
| `tool`     | Tool call in progress                 | Specific frame per tool (grapple, magnifier, wand) |
| `success`  | Tool call or test passed              | Wing spread / heart / stamp        |
| `error`    | Tool call or test failed              | Flicker / frown / siren            |
| `closed`   | Case closed (session ended)           | Nod off / fade to static silhouette |

**Rules:**
- Each state is a small frame array (3-6 lines × 5-12 cols).
- Transition between states is a 200-400ms cross-dissolve.
- The mascot is **opt-outable** via `mascot.enabled: false` in the theme.
- The mascot **never moves to a different position** during a session — it has a home.

**Default mascots for v1:**

- **Gotham** — bat-signal glyph (ellipse + bat). States: idle (slow pulse), thinking (rapid pulse), tool (varies: magnifier for search, grapple for build, mask for plan), success (wing spread), error (flicker).
- **Kawaii** — senpai-cat `(=^・ω・^=)`. States: idle (blinks), thinking (looks up `˙ᵕ˙`), tool (varies: wand for build, magnifying glass for search), success (hearts fly out), error (crying).
- **Noir** — a fedora silhouette `🎩` over a blank face. States: idle (still), thinking (smoke from a pipe appears), tool (varies: magnifying glass for search, revolver for run), success (stamp *"CASE CLOSED"*), error (a "?" appears and disappears).

---

## 9. Vocabulary overrides — full lexicon

Every visible string in the TUI can be overridden. The theme ships a vocabulary table:

```jsonc
"vocabulary": {
  // tool names
  "tool.build":      "Strike",
  "tool.plan":       "Investigate",
  "tool.test":       "Grapple",
  "tool.search":     "Recon",
  "tool.commit":     "Seal the case",

  // status strings
  "status.thinking": "Engaging the night…",
  "status.idle":     "The city watches.",
  "status.error":    "Hostile contact.",
  "status.success":  "Case cracked.",
  "status.tool":     "Deploying gadget…",

  // chrome labels
  "label.theme":     "Gotham",
  "label.model":     "Batcomputer",
  "label.session":   "Case",
  "label.cost":      "Ledger",

  // session
  "session.prefix":  "CASE-",
  "session.tagline": "Closed {n} cases, {tokens} leaks plugged.",

  // placeholders
  "prompt.placeholder": "What's the case, citizen?",
  "prompt.empty":       "The night is quiet. Too quiet.",

  // errors
  "error.toolFailed":  "Gadget jammed.",
  "error.network":     "Comms down.",
  "error.rateLimit":   "Even Batman waits."
}
```

A v1 theme must implement at minimum: `tool.*`, `status.*`, `label.*`, `session.prefix`, `prompt.placeholder`. Everything else is bonus.

---

## 10. Agent voice — opt-in style guide

Themes can ship a **style guide** that is injected into the system prompt as a "voice hint." The user opts in the first time a theme with a voice is selected.

```jsonc
"voice": {
  "styleGuide": "You are B., Batman's contact in the terminal. Speak in terse, brooding noir monologues. 1-2 sentence answers preferred. Use noir metaphors ('the bug', 'the case', 'the dame'). No exclamation marks. No emoji. Sign off with '— B.' on long answers.",
  "emojiBudget": 0,
  "signature": "— B.",
  "injectIntoSystemPrompt": true,
  "firstMessage": "Gotham. The night begins. State the case.",
  "goodbye": "Until the next case."
}
```

**Rules:**
- `injectIntoSystemPrompt: false` by default in v1. Themes that want it set it `true`, and the user gets a one-time prompt: *"This theme colors the agent's voice. Allow? [y/n]"*.
- The style guide is a **hint**, not a binding instruction. The model may deviate; that's fine.
- The signature is appended only on "long" responses (configurable threshold, default 200 chars).
- `firstMessage` is shown the first time the user opens the theme in a session. It is **not** an actual LLM message — it's a static string from the theme, rendered like a real response.

---

## 11. The case-file sidebar

This is the 9-star moment that turns the right panel from "status" into "lore." The sidebar's structure is themed:

**Default opencode sidebar (kawaii version, for reference):**
```
Context
35,839 tokens
4% used
$0.23 spent

MCP
• figma Connected
• widotsh Connected

LSP
LSPs are disabled
```

**Gotham version (9-star):**
```
CASE FILE  7f3a
─────────────────
opened       11:47 PM
last act     1:28 PM (closed)
caseload     30 (3 open, 27 closed)

LEAKS        35,839 / 1M
LEDGER       $0.23
TIME ON CASE 4h 22m

GADGETS
  figma       online
  widotsh     online

INFORMANTS   none active

GAZETTE
  11:47 PM  Case vault.c closed
  11:32 PM  3 leaks plugged
  11:18 PM  Case opened
```

**Generalization:**
- Kawaii's sidebar: `FRIENDS LIST`, `MOOD`, `STREAK` (consecutive sessions with tests passing), `TODAY'S SPARKLES`.
- Noir's sidebar: `THE CASEBOOK`, `THE DAME` (a randomly-named case title from the user's last file), `RAINFALL` (token count, themed as weather), `THE CAPTAIN` (LSP, framed as an informant who sometimes knows things).

The sidebar is **the world's status panel**. It is not a debug output. It is a story about you.

---

## 12. Easter eggs — the "why people make YouTube videos" tier

Easter eggs are token-pattern triggers in the prompt or in the code. The user never reads a manual; they discover them.

**v1 starter set (Gotham):**

| Trigger   | Effect                                                  |
|-----------|---------------------------------------------------------|
| `batman`  | Bat-signal flashes once, full-screen, 100ms             |
| `joker`   | Glitch-inversion frame (1 frame, 60ms) + agent says "Don't." |
| `robin`   | Prompt border turns yellow-green for the message       |
| `rachel`  | 1-second silence, rain pauses, agent responds softly    |
| `alfred`  | Alfred appears in the status bar, says one line         |
| `batarang`| Cursor trail (3 frames, bat-shaped) for 3 seconds       |
| `wayne`   | Wayne Enterprises ledger flashes gold                   |
| `gotham`  | Background dims 5% for 1s, then restores                |
| `detective` | A fedora appears on the mascot for the message       |
| `night`   | Triggers the night-mode palette (overrides clock)       |
| `case`    | "Case filed." appears in the sidebar momentarily        |
| `cave`    | A small ASCII batcave opens in the ambient zone for 2s  |

**Discovery loop:** easter eggs are documented **only** in a hidden `/lore <theme>` command, which itself is an easter egg. Press `?` 5 times in 10 seconds to unlock `/lore`. This is the user-acquired "I earned the manual" moment.

---

## 13. The world-clock (11-star, opt-in)

The world has a clock. If `worldClock.enabled: true`, the theme reacts to the time of day:

| Time          | Gotham                                      | Kawaii                       | Noir                       |
|---------------|---------------------------------------------|------------------------------|----------------------------|
| 00:00-05:59   | Rain heaviest, signal dim, "deep night"     | "Midnight sparkle" mode      | "After hours" — rain + noir typography |
| 06:00-11:59   | Signal full, "dawn patrol"                  | "Morning sunbeam" palette    | "Morning briefing" — brighter sepia |
| 12:00-17:59   | "Daylight" — palette shifts to grey + yellow| "Daydream" — softer pastels  | "The day shift"            |
| 18:00-23:59   | "Gotham at dusk" — palette deepens          | "Sunset" gradient            | "The city at night"        |

**The user is in control:** `worldClock.enabled: false` by default. Some users want stability. Some want a living world. The flag is for the second group.

---

## 14. The killer 11-star moment — contextual first contact

**The setup:**
- User installs opencode. Runs it for the first time. No theme set.
- opencode does **not** auto-apply a theme. Instead, it offers **one prompt**, framed as a question, not a command.

**The signal-gathering (silent, before the prompt):**
- Local time.
- OS color scheme (light/dark).
- Project type (detected from file extensions, root files).
- Time since last activity (probably "first run").
- Anything the user has already done (e.g., installed a theme file but never activated it).

**The prompt (one of many possible framings):**
- *"It's 11:47 PM. Your project has a `vault.c`. You look like a Gotham kind of night. [Tab to preview]."*
- *"It's a Tuesday morning. 3 MCP servers are loaded. Try Cyberpunk Neon? [Tab to preview]."*
- *"You have an empty workspace and a fresh install. Let me suggest Kawaii. [Tab to preview]."*

**The preview (when user presses Tab):**
- The user's **actual file tree** is rendered in the theme's preview card. Not a sandbox. Their files. `package.json` labeled "the package". `main.c` labeled "the source". `README.md` labeled "the dossier". `.env` labeled "the vault" (in batman). `tests/` labeled "the lie detectors" (in noir).
- The mascot animates. The ambient zone runs. The vocabulary is live.
- This is the **most informative 4 seconds** the user will ever spend — they see the theme over their actual work.

**The commit:**
- Press Enter. The world layers over their work. The agent speaks its first themed line.
- The user is now the protagonist.

**The user is in control:**
- A "no thanks" button is one keystroke (`n`). The prompt never appears again.
- A "ask me later" mode (`worldClock.suggestionCadence: weekly`) re-offers a different theme once a week.
- An "always" mode (`worldClock.suggestionCadence: every-session`) is for the user who loves the surprise.

---

## 15. Generalization — how each tier plays in other themes

The ladder is genre-agnostic. Each tier is a *kind of moment*, not a batman-specific feature. The way they manifest varies:

| Tier  | Kawaii                                                  | Noir                                                  | Cyberpunk Neon                                       |
|-------|---------------------------------------------------------|-------------------------------------------------------|------------------------------------------------------|
| 7-star | Sparkle-converge transition; senpai-cat mascot; kaomoji status | Typewriter roll; fedora mascot; "the dame" sidebar  | Glitch-in transition; neon-sign mascot; hex prompt   |
| 9-star | "Tokyo at dusk" intro; sparkles react to typing speed  | "After hours" intro; typewriter font is *real*; the dame persists across sessions | "Jack in" intro; cost panel = corp balance sheet    |
| 11-star | Senpai-cat remembers your name; 7-test streak easter egg; "yatta!" flash on success | The Captain's informant hints; rain follows time of day; recurring dame character | OS-level neon flicker; sound design; flatline red frame on errors |

**The 11-star move is always the same:** the world is the protagonist, the user is the player, the code is the quest, time passes, characters exist, the world has continuity.

---

## 16. The Chesky move — where we land

**Recommendation: ship 9-star in v1. Not 11. Here's why:**

- 9-star is the first tier where the user wants to tell someone about it. The intro sequence, the case-file sidebar, the `/memento` command, the themed code highlighting — these are all shippable. The schema needs to be designed for 12 layers but the v1 themes light up 8-9 of them.
- 11-star requires signals the TUI doesn't have yet: long-running session memory, OS-level hooks (tab title, cursor color are easy; dock icon is hard), sound. **Those are the second-arc engineering work.** But the theme schema should be designed so they slot in without breaking v1 themes.
- The biggest gap is the **contextual first contact** — the 11-star moment where opencode offers a theme based on the moment. That's the single most magical thing on the list, and it requires: a "no theme set, but here's a moment" state, OS signal access, and a tasteful one-time prompt. Save it for v1.5.

**v1 ships:**
- 9-star Gotham theme (replaces current batman.json).
- 7-star Kawaii + Noir themes (reference implementations of the schema).
- A new `world` block in the schema that supports all 12 layers (with placeholders for `clock`, `characters`, `sound`, `memory`, `worldBleed` even if v1 themes leave them empty).
- A `/themes` gallery with animated preview cards.
- Cinematic theme switching.
- `/memento` and `/intro <theme>` commands.

**v1.5 adds:**
- Contextual first contact.
- World-clock (day/night).
- Alfred-style character hints.
- Sound + visual-sound fallback.

**v2.0 adds:**
- Long-running world memory (streaks, recurring characters).
- Sound design + visual-sound.
- World-bleed (tab title, cursor color, dock icon).
- `/lore` and the manual-as-easter-egg.

The schema for v1 must be designed so **none of v1.5 and v2.0 require schema breaks**.

---

## 17. Open questions for the design

1. **Mascot sizing** — should the mascot be a fixed 6×6 area, or fluid up to 12×6 for "rich" themes? Fluid is more expressive but eats sidebar real estate.
2. **Sound fallback** — visual-sound (screen flash) is great for users without audio terminals, but should it be opt-in or the default for everyone?
3. **Multi-theme sessions** — can a session mix two themes? E.g., "Gotham chrome, Kawaii voice." Probably overkill for v1, but the schema should leave the door open.
4. **Theme marketplace** — `/theme install gotham-by-someone` is a v3 idea, but the gallery UX should be designed so adding a "user themes" tab is a no-op.
5. **Performance** — ambient zone at 6fps, mascot at 4fps, cinematic at 30fps for 1.5s. The total CPU cost should be <1% on a modern machine. Need a real benchmark.
6. **Accessibility** — themes must respect `prefers-reduced-motion`, `prefers-color-scheme`, and screen-reader-friendly output (the ambient zone is silent to screen readers; mascot frames have alt text in the manifest). Color contrast WCAG AA minimum.
7. **Theme size** — should a theme file have a hard size cap (e.g., 16KB) to prevent abuses? Yes, probably 32KB hard cap.
