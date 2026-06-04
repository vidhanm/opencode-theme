# Opencode Repo Analysis — 9-Star Feasibility

> A grounded look at the opencode TUI codebase, after cloning `https://github.com/vidhanm/opencode.git` to `opencode-source/`. The question this answers: **which 9-star start-experience features are free, which need an upstream PR, and which need a fork?**

---

## TL;DR

The opencode TUI is **already engineered for themes to be more than colors**. There's a rich plugin system with slots, sound, events, KV, lifecycle, and a custom `FrameBufferRenderable` for animated effects. **~80% of the 9-star plan is a config-or-plugin exercise.** The remaining 20% (system-prompt voice injection, theme-aware `/themes` gallery) is a small upstream PR.

The 11-star stuff (world clock, contextual first contact, OS-level bleed) is a bigger surface but each piece is a clean extension point.

---

## 1. The rendering layer — `@opentui/core` + `@opentui/solid`

- **TUI framework:** OpenTUI (Go-based renderer, exposed as a TypeScript API).
- **Component model:** SolidJS for reactivity (`createSignal`, `createMemo`, `createEffect`, `createStore`).
- **Custom renderables:** `FrameBufferRenderable` exists today (see `bg-pulse.tsx` + `bg-pulse-render.ts`). The existing example is a "Go upsell art" painter that does live framebuffer animation.
- **Performance primitive:** `RenderableOptions.live = true` + a custom `renderSelf(buffer, deltaTime)` method. **This is the exact primitive for ambient rain / sparkles / swooping bats.** We don't need to invent a new rendering system — we just write a `RainPainter`, a `SparklePainter`, a `BatSwoopPainter`, each as a `FrameBufferRenderable` subclass.

**Verdict:** 9-star motion features are **free**. A theme world plugin can ship a custom painter and register it via `api.slots.register({ slots: { home_footer: <RainPainter /> } })`.

---

## 2. The theme system — well-engineered, colors-only

`packages/opencode/src/cli/cmd/tui/context/theme.tsx` is the source of truth.

**Built-in themes (35):** `aura, ayu, catppuccin(-frappe|-macchiato), cobalt2, cursor, dracula, everforest, flexoki, github, gruvbox, kanagawa, material, matrix, mercury, monokai, nightowl, nord, osaka-jade, one-dark, opencode, orng, lucent-orng, palenight, rosepine, solarized, synthwave84, tokyonight, vesper, vercel, zenburn, carbonfox`. **No kawaii** — kawaii is a community theme (or custom).

**Loading priority (line 138-149):**
```
defaults < plugin installs < custom files < generated system
```

**Where custom themes are loaded from (line 488-513):**
- `~/.config/opencode/themes/*.json`
- `**/.opencode/themes/*.json` (walks up from cwd)

**Schema (`TuiThemeCurrent` in `packages/plugin/src/tui.ts` lines 303-357):** 50+ color tokens + `thinkingOpacity`. Supports `defs` (named refs), `dark`/`light` variants, hex / RGBA / ANSI / "transparent" / ref-name resolution. Excellent design.

**`TuiTheme` API (line 359-367):** exposes `current`, `selected`, `has(name)`, `set(name)`, `install(jsonPath)`, `mode()`, `ready`. Note the `install(jsonPath)` — themes can be installed programmatically.

**Verdict:** the colors-only foundation is **rock solid**. The shape we want to extend is a new sibling `TuiThemeWorld` (or `TuiThemeExtras`) type that the existing `TuiTheme` carries. Additive. No breakage.

---

## 3. The plugin system — this is the carrier

`TuiPluginApi` (in `packages/plugin/src/tui.ts`, lines 581-626) is **the world-layer host**. Every 9-star feature except voice can land here:

| API surface | What it gives us |
|---|---|
| `theme` | read active theme; observe when theme changes |
| `client` | SDK to the opencode server (sessions, messages, parts) |
| `event` | subscribe to server + TUI events (session.status, message.part.updated, session.error, question.asked, permission.asked, …) |
| `renderer` | direct access to the OpenTUI renderer (for screen-level effects) |
| `slots` | register UI in `home_logo`, `home_prompt`, `home_prompt_right`, `home_footer`, `home_bottom`, `session_prompt`, `session_prompt_right`, `sidebar_title`, `sidebar_content`, `sidebar_footer` |
| `lifecycle` | `onDispose` for cleanup |
| `state` | read sessions, providers, LSP, MCP, paths, VCS, worktree |
| `ui` | `Dialog`, `DialogAlert`, `DialogConfirm`, `DialogPrompt`, `DialogSelect`, `Prompt`, `toast`, `dialog` |
| `attention` | `notify({ message, sound, notification })` + `soundboard.registerPack({...})` |
| `keymap` | register commands + keybindings |
| `mode` | modal modes |
| `route` | navigate between routes |
| `kv` | persistent key-value store (used by themes today for `theme_mode_lock`) |
| `tuiConfig` | current resolved config |
| `lifecycle` | `signal: AbortSignal`, `onDispose` |
| `plugins` | list/install/activate other plugins |

**Pattern (from `feature-plugins/sidebar/context.tsx`):**
```ts
const tui: TuiPlugin = async (api) => {
  api.slots.register({
    order: 200,  // > 100 = override the default
    slots: {
      sidebar_content(_ctx, props) {
        return <CaseFile api={api} session_id={props.session_id} />
      },
    },
  })
}
```

A `batman-world` plugin can register **every world-layer feature** through `slots`:
- `home_logo` → bat-signal glyph (breathing animation)
- `home_footer` → rain ambient zone
- `home_prompt` → themed placeholder ("What's the case, citizen?")
- `session_prompt_right` → themed model label
- `sidebar_content` → case file (tokens → "LEAKS", cost → "LEDGER", MCP → "GADGETS")
- `sidebar_footer` → mascot reactive to state

**Plus events, keymap (for `/themes`, `/intro`, `/memento`), KV (for streaks / time-of-day), and `attention.soundboard.registerPack` (for the thwip/thunder).**

**Verdict:** the plugin system is the entire 9-star world layer, ready to host. **No upstream changes needed for 8-9 star features.** Just write a plugin.

---

## 4. The sound system — already built

`TuiAttentionSoundboard` (in `packages/plugin/src/tui.ts` lines 265-274):
```ts
registerPack(pack: TuiAttentionSoundPack): () => void
activate(id, options): boolean
current(): string
list(): ReadonlyArray<TuiAttentionSoundPackInfo>
```

`TuiAttentionSoundPack` (line 252-256):
```ts
{
  id: string
  name?: string
  sounds: Partial<Record<TuiAttentionSoundName, string>>
}
```

`TuiAttentionSoundName` (line 235-236): `"default" | "question" | "permission" | "error" | "done" | "subagent_done"`

A batman theme plugin can:
```ts
api.attention.soundboard.registerPack({
  id: "batman",
  name: "Dark Knight",
  sounds: {
    done: "./sounds/thwip.wav",
    error: "./sounds/thunder.wav",
    default: "./sounds/grapple.wav",
  },
})
```

The plugin runtime at `runtime.ts:174-182` already handles `resolveAttentionSoundPaths(pluginRoot, pack.sounds)` — sound files can ship inside the plugin directory.

**Verdict:** sound is **free**. Ship `.wav` files in the plugin's `sounds/` dir.

---

## 5. The event system — full session observability

Plugins can subscribe to a rich event bus (`runtime.ts:605-608`):
```ts
api.event.on(type, handler)
```

**Events we care about for easter eggs / world reactions:**
- `session.status` — busy / idle / retry (the agent state machine)
- `session.error` — error
- `message.part.updated` — every text/tool/thinking part of a message (e.g. tool call starting, tool call finishing, text chunk streaming)
- `question.asked` / `question.replied` / `question.rejected`
- `permission.asked` / `permission.replied`
- `session.deleted`
- `installation.update-available`
- `tui.prompt.append` / `tui.command.execute` / `tui.toast.show` / `tui.session.select` (TUI-internal)

The pattern from `feature-plugins/system/notifications.ts` shows the full event-to-attention integration. A batman plugin can do exactly the same, but route events to themed effects (mascot state changes, ambient pulses, sound pack activation, easter egg triggers).

**Verdict:** events are **free**. Every 9-star reactive feature (mascot state, easter eggs, world reactions) is a single `api.event.on(...)` call.

---

## 6. The KV system — persistent per-theme state

`packages/opencode/src/cli/cmd/tui/context/kv.tsx`:
- File-backed JSON store at `~/.config/opencode/state/kv.json`
- Process-locked writes (Flock), atomic temp+rename
- API: `kv.get(key, fallback)`, `kv.set(key, value)`, `kv.signal(name, defaultValue)` for fine-grained reactivity

**Used today by the theme system for:** `theme`, `theme_mode`, `theme_mode_lock`. These keys are how the active theme persists across sessions.

**What this unlocks for world layers:**
- `batman.case_streak` — consecutive test-passing sessions
- `batman.last_case` — for the returning-user "Last case" easter egg
- `batman.intro_shown` — for the first-run gate on the opening sequence
- `batman.world_clock_phase` — the 3am-rain, 6am-dawn state machine

**Verdict:** KV is **free**. World state is shipped the same way theme prefs are shipped.

---

## 7. The slot system — the UI is already sliced

`TuiHostSlotMap` (lines 455-486) defines the host's sliceable UI:

| Slot | What lives there today | What a world plugin can put there |
|---|---|---|
| `app` | top-level app frame | (rare) |
| `app_bottom` | status bar / footer | themed status line |
| `home_logo` | opencode logo | bat-signal breathing |
| `home_prompt` | the home prompt | themed placeholder, themed frame |
| `home_prompt_right` | the right side of the home prompt | model label with sigil |
| `home_bottom` | under the prompt | ambient rain |
| `home_footer` | footer | weather / clock / world state |
| `session_prompt` | the session prompt | themed placeholder, themed frame |
| `session_prompt_right` | right side of session prompt | themed model label |
| `sidebar_title` | sidebar header | "CASE FILE 7f3a" |
| `sidebar_content` | sidebar body | case file (LEAKS, LEDGER, GADGETS) |
| `sidebar_footer` | sidebar bottom | mascot reactive to state |

**Order = priority.** A plugin with `order: 200` overrides the internal `order: 100` plugins. So the theme plugin wins the slot, and the default plugin becomes invisible (or wraps it).

**Verdict:** slots are **free**. Every world-layer UI surface has a designated hook.

---

## 8. The `/themes` dialog — needs work

`packages/opencode/src/cli/cmd/tui/component/dialog-theme-list.tsx` (50 lines) is currently a flat alphabetical list of theme names. No preview, no mascot, no tagline, no animation.

**The current behavior** is a `DialogSelect` with `options = Object.keys(theme.all()).sort()`. Title is "Themes". Moving with arrow keys calls `theme.set(opt.value)` — so preview-while-moving is **almost there**, just needs a preview pane.

**Verdict:** this is a small upstream PR (or a local override via a slot/plugin). Add a `description` and a 6-line ASCII preview card per option, and the gallery goes from 1-star to 7-star in one PR. ~150 lines of TSX.

---

## 9. The system prompt — voice injection needs a PR

**Where system prompts are built:** `packages/opencode/src/session/system.ts` (line 19-33) — per-model prompt selection. Returns `[PROMPT_BEAST]`, `[PROMPT_GPT]`, `[PROMPT_ANTHROPIC]`, etc.

**Where prompts are assembled:** `packages/opencode/src/session/prompt.ts` — concatenates model prompt + skills + environment into a system message array.

**Plugin API has no voice hook today.** The plugin can read `api.client.session.messages(sessionID)` and observe LLM replies, but it cannot inject a "voice style guide" into the system prompt.

**What we'd need (small PR to opencode):**
1. A new optional field on theme manifests: `voice.styleGuide`, `voice.signature`, `voice.emojiBudget`, `voice.injectIntoSystemPrompt`.
2. A new opt-in flow: when a user activates a theme with `voice.injectIntoSystemPrompt: true`, show a one-time prompt: *"This theme colors the agent's voice. Allow? [y/n]"*. Persist the choice in `kv.json` (similar to `theme_mode_lock`).
3. A new hook in `system.ts` / `prompt.ts`: `if (themeVoice && voiceApproved) { system.push(themeVoice.styleGuide) }`. Or — better — make it a service that plugins can register against, so the voice can come from a plugin, not just a theme JSON.

**Verdict:** voice injection is an **upstream PR**. Clean, additive, ~50-100 lines. Worth doing properly because it sets the precedent for any future persona / voice system.

---

## 10. The prompt placeholder — already pluggable

`packages/opencode/src/cli/cmd/tui/component/prompt/index.tsx` lines 76-79:
```ts
placeholders?: {
  normal?: string[]
  shell?: string[]
}
```

The Prompt component already accepts a placeholder array. A theme plugin can find where the home/session prompt is rendered and inject themed placeholders. Or — the placeholders could be exposed via the theme manifest's `vocabulary.prompt.placeholder` field, and the prompt component would read it via the theme context.

**Verdict:** themed placeholder is **free** if we accept a plugin implementation, **one-line schema change** if we want it in the theme JSON.

---

## 11. Custom renderable for ambient — already done

`bg-pulse.tsx` and `bg-pulse-render.ts` show the exact pattern: a Solid component that wraps a `FrameBufferRenderable` with a custom painter, `live: true`, and a `renderSelf` that does per-frame work. This is **the** primitive for ambient motion.

A `RainPainter` that does ASCII rain in 2 rows at 6fps is a small custom renderable. A `BatSwoopPainter` that animates a bat-silhouette every 60s is even smaller. A `SparklePainter` for kawaii is trivial.

**Verdict:** ambient motion is **free**. Copy `bg-pulse.tsx`, swap the painter.

---

## 12. The mascot — needs a custom renderable

Same `FrameBufferRenderable` pattern, but the mascot is **state-driven**, not time-driven. The plugin observes `api.event.on("session.status", ...)` and `api.event.on("message.part.updated", ...)` to determine state (idle / thinking / tool / success / error / closed), then swaps the painter's frame set.

The mascot has a "home" (a designated slot) and a state machine driven by events. **All free primitives.** ~100-200 lines for a really good batman mascot.

---

## 13. Vocab / sidebar rewriting — slot overrides

The default `sidebar_content` is split into 6 internal plugins (context, files, todo, mcp, lsp, footer). A world plugin can register **its own** `sidebar_content` slot at a higher `order` to override all of them at once and render the case file (LEAKS, LEDGER, GADGETS, INFORMANTS, GAZETTE) in one go.

**Verdict:** vocabulary + sidebar rewriting is **free**. Slot override.

---

## 14. Contribution model

`CONTRIBUTING.md` (root) and `AGENTS.md` (root + `packages/opencode/`) define the rules:

- **Default branch is `dev`, not `main`.** Use `dev` or `origin/dev` for diffs.
- **Commit messages:** `type(scope): summary`. Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`. Scopes: `core`, `opencode`, `tui`, `app`, `desktop`, `sdk`, `plugin`, …
- **Style:** SolidJS reactivity, Bun APIs, avoid `try/catch`, avoid destructuring, avoid `else`, prefer `const` over `let`. Effect framework for backend services.
- **Tests:** cannot run from repo root; run from package dirs (`packages/opencode`). No mocks. `bun typecheck` from package dirs.
- **Plugins can be shipped as npm packages** with a `oc-themes` field in `package.json` listing theme files. (`packages/plugin/src/shared.ts:238-262`)

---

## 15. The 10-question feasibility scorecard

| # | Start-experience feature | Free? | Notes |
|---|---|---|---|
| 1 | Cinematic theme switch (~1.5s transition) | **Yes** (plugin) | Custom `FrameBufferRenderable` painter triggered on `theme.set()` event |
| 2 | Animated `/themes` gallery with preview cards | **PR needed** | Override `dialog-theme-list.tsx`; ~150 LOC |
| 3 | Mascot in sidebar, state-driven | **Yes** (plugin) | Custom renderable + event subscription |
| 4 | 2-row ambient zone (rain / sparkles / swoop) | **Yes** (plugin) | Custom renderable, 60-200 LOC |
| 5 | Themed vocabulary (status strings, tool names) | **Yes** (plugin) | Slot override on `sidebar_content`, `session_prompt` |
| 6 | Themed code highlighting | **Yes** (theme JSON) | Already supported via `syntax*` tokens |
| 7 | Themed prompt placeholder ("What's the case, citizen?") | **Yes** (plugin or 1-line schema) | Already pluggable via `placeholders.normal[]` |
| 8 | Sound pack (thwip on success, thunder on error) | **Yes** (plugin) | `attention.soundboard.registerPack({...})` |
| 9 | Voice injection (style guide into system prompt) | **PR needed** | ~50-100 LOC in `session/system.ts` + opt-in KV flag |
| 10 | First-run opening sequence (rain + typewriter intro) | **Yes** (plugin) | Plugin's `tui()` entrypoint + KV `intro_shown` flag |
| 11 | `/intro <theme>` replay command | **Yes** (plugin) | `api.keymap.registerLayer` + custom JSX |
| 12 | `/memento` save-the-moment command | **Yes** (plugin) | `api.ui.Dialog` + clipboard utility |
| 13 | Easter eggs (token-pattern triggers) | **Yes** (plugin) | Subscribe to `message.part.updated`, match patterns, render effects |
| 14 | World state / streaks (kv persistence) | **Yes** (plugin) | `api.kv.get/set` |
| 15 | World clock (3am rain, 6am dawn palette shift) | **Yes** (plugin) | Plugin's `tui()` registers a tick + palette swap |
| 16 | Contextual first contact ("It's 11:47 PM. Try Gotham?") | **PR needed** | One-shot first-run dialog + OS signal access (date, OS theme) |
| 17 | OS-level bleed (tab title, cursor color) | **Partly** (plugin) | `renderer.setBackgroundColor()` works; OSC 0/2/12 for tab/cursor need a tiny helper |
| 18 | Long-running world memory across sessions | **Yes** (plugin) | `api.kv` already persists; world state on first load of new session |
| 19 | `Case Zero` tutorial (pre-loaded first task) | **Fork / heavy PR** | Auto-cloning a sandbox + scripted walkthrough is bigger than a plugin |
| 20 | Theme marketplace (`/theme install …`) | **Already exists** | `api.plugins.install(spec)` and the runtime already supports npm-distributed themes |

---

## 16. What the user has today vs. what 9-star requires

| Today | 9-star | Effort |
|---|---|---|
| `batman.json` colors only | `batman.json` colors + `world` block | **~50 LOC JSON** (the manifest extension) |
| (no plugin) | `batman-world` plugin (TS, ships alongside the JSON) | **~600-1000 LOC TS** (custom renderables, slots, events, sound) |
| (no upstream) | `/themes` gallery with preview cards | **~150 LOC** in `dialog-theme-list.tsx` (PR) |
| (no upstream) | Voice injection hook in system prompt | **~50-100 LOC** in `session/system.ts` + `prompt.ts` (PR) |
| (no upstream) | Contextual first contact | **~100-200 LOC** first-run dialog + OS signal access (PR) |
| (no upstream) | Tab title / cursor color | **~30 LOC** OSC helper (PR, optional) |

**Total engineering for 9-star:** ~1500 LOC plugin + ~400 LOC upstream PR (4 small, additive PRs).

**Total engineering for 11-star:** + world clock + contextual first contact + tutorial framework + OS bleed = +800-1500 LOC. Mostly upstream because they touch first-run, system prompt, and OS surface.

---

## 17. The Chesky-shaped recommendation, now grounded

Given what's actually here, the realistic plan is:

**v1 (ship in this repo, no upstream dependency):**
- A `batman.json` *and* a `batman.json` with a new `world` block (manifest shape proposal).
- A `batman-world/` plugin (TypeScript, ships next to the JSON) that:
  - Registers slots for mascot, ambient, sidebar case file, prompt placeholder, status label.
  - Subscribes to events for state-driven mascot + easter eggs.
  - Registers a sound pack (`.wav` files in `sounds/`).
  - Registers `/intro batman`, `/memento` commands.
  - Uses `kv` for first-run gate, world clock, streaks.
  - Implements the cinematic transition via a custom `FrameBufferRenderable` painter.

**v1 upstream PRs (4 small, additive):**
1. `feat(tui): theme gallery with preview cards` — replaces `dialog-theme-list.tsx` with the 7-star gallery.
2. `feat(tui): theme.voice hook` — adds `TuiThemeWorld.voice` and the system-prompt injection point.
3. `feat(tui): theme.placeholder hook` — exposes `placeholders.normal[]` to the theme manifest.
4. `feat(tui): OSC helpers for tab title and cursor color` — small but unlocks world-bleed.

**v1.5 (the 11-star push):**
- World clock (plugin-only, no upstream).
- Contextual first contact (upstream PR — first-run dialog).
- Tutorial framework (upstream PR or fork — auto-clone sandbox).
- `bat-commit` mode (plugin + small `git` hook).

**None of v1 requires a fork.** All four upstream PRs are additive, ~50-200 LOC each, and don't touch any existing public API. They should each be PR-able independently.

---

## 18. Open questions for the user

1. **Plugin vs. monorepo contribution** — should the `batman-world` plugin live in this repo (alongside the JSON) and ship as a local plugin (`file://`), or in a separate repo published to npm? Local is faster; npm is distributable.
2. **Which hero themes for v1?** — Gotham, Kawaii, Noir. (Same recommendation as `START-EXPERIENCES.md`.)
3. **Submit the upstream PRs as one mega-PR or four atomic PRs?** — Atomic is the opencode contribution model (`feat`, `fix`, `docs` per PR). Recommend atomic.
4. **Schema placement** — should the new `world` block be inside the existing `theme.json`, or in a sibling `world.json` next to the theme? Sibling is cleaner for plugin packaging; inline is simpler.
5. **Sound file licensing** — original sound effects we generate? License-clean third-party? Silence-by-default with opt-in?

---

## 19. Repo conventions to honor

- Commits: `feat(tui): ...` for the gallery, `feat(theme): ...` for the manifest, `feat(plugin): ...` for the batman plugin.
- Default branch: `dev` (not `main`) for any upstream PR.
- Tests: `bun test` from `packages/opencode/`. Avoid mocks.
- Typecheck: `bun typecheck` from `packages/opencode/`.
- Style: SolidJS, Bun APIs, no `try/catch`, no `else`, prefer `const` over `let`, no destructuring, dot notation.
- Plugins can be either local file plugins or npm packages; the local path is fastest to iterate.
