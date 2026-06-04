# TUI Themes

Batman-themed color schemes for TUI coding applications, plus the **Gotham world plugin** that turns the opencode TUI into a noir detective's terminal. Dark Knight noir — pure black, charcoal, bat-yellow accent.

## What's here

- **`opencode/batman.json`** — the color theme. 18 named colors (`gotham`, `wayne`, `batarang`, …) mapped to opencode's color tokens, plus a `_world` block with vocabulary, sound pack paths, intro/outro strings, mascot frames, and easter-egg metadata.
- **`batman-world/`** — the opencode TUI plugin that turns the theme into a world. Re-skins the sidebar as a case file (LEAKS / LEDGER / GADGETS / INFORMANTS), overrides the prompt placeholder, registers a sound pack, adds `/intro` and `/memento` commands.

## Progress

- [x] Batman colors for OpenCode
- [x] Gotham world plugin v0.1 (case-file sidebar, themed prompt, sound pack, `/intro`, `/memento`)
- [ ] Mascot + ambient motion (v0.2)
- [ ] Easter-egg triggers (v0.2)
- [ ] Voice injection (upstream PR)
- [ ] Cinematic theme-switch transition (v0.3)
- [ ] World clock + Alfred-style character hints (v1.5)
- [ ] Batman theme for other TUI apps (lazygit, btop, k9s, delta, etc.)

## Structure

```
.
├── opencode/                       # OpenCode theme files
│   ├── batman.json                 # color theme + _world manifest
│   └── README.md
├── batman-world/                   # OpenCode TUI plugin
│   ├── index.tsx                   # entry: slots + sound pack + commands
│   ├── src/                        # case-file, prompt, intro, memento, world helpers
│   ├── scripts/gen-sounds.ts       # generates the procedural .wav placeholders
│   ├── sounds/                     # thwip.wav, thunder.wav, grapple.wav
│   └── README.md
├── START-EXPERIENCES.md            # 1-11 star design ladder
├── OPENCODE-REPO-ANALYSIS.md       # feasibility of 9-star against opencode TUI source
└── README.md
```

## Quick start

**OpenCode (colors only):**

```bash
mkdir -p ~/.config/opencode/themes
cp opencode/batman.json ~/.config/opencode/themes/
```

In OpenCode, run `/theme` and select `batman`.

**OpenCode (with the Gotham world plugin):**

```
/plugin install file:///absolute/path/to/TUI%20theme/batman-world
```

Then `/theme batman`. The sidebar becomes a case file, the prompt placeholder reads *"What's the case, citizen?"*, and `/intro` plays the opening frame.

See [`opencode/README.md`](opencode/README.md) and [`batman-world/README.md`](batman-world/README.md) for full details, palette, and dev workflow.
