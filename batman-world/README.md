# batman-world — Gotham for OpenCode TUI

The **world layer** that turns the `batman` color theme into a place to live. Same project as `opencode/batman.json`; this directory is the plugin that lights up mascot, ambient, vocabulary, sound, and easter eggs.

## What's in v0.1

- **Case-file sidebar.** Overrides `sidebar_content`. Tokens become `LEAKS`, cost becomes the `LEDGER`, MCP servers become `GADGETS`, LSP becomes `INFORMANTS`. Session ID is reformatted as `CASE-XXXX`.
- **Themed prompt placeholder.** Overrides `home_prompt` and `session_prompt` so the placeholder reads *"What's the case, citizen?"* (or whatever your `world.vocabulary.prompt.placeholder` says).
- **Sound pack.** A "Dark Knight" sound pack with three procedurally generated `.wav` files. Activates automatically when Gotham is the active theme. `done` plays thwip, `error` plays thunder, `default` plays grapple.
- **`/intro` command.** Replays the opening frame. `Ctrl+P` → "Gotham intro" or type `/intro` or `/gotham`.
- **`/memento` command.** Builds an ASCII case-file card with the current session info, copies it to clipboard. `Ctrl+P` → "Save memento" or type `/memento`.

## What's not in v0.1 (next up)

- Mascot (state-driven bat-signal, breathing animation)
- Ambient rain (custom `FrameBufferRenderable`)
- Easter-egg triggers (`joker` glitch, `alfred` appears, `batarang` cursor trail)
- Voice injection into the system prompt (needs upstream PR)
- Cinematic theme-switch transition
- World clock (3am rain, 6am dawn palette shift)

## Install

The plugin is a `file://` plugin. From the OpenCode TUI:

```
/plugin install file:///absolute/path/to/TUI%20theme/batman-world
```

Or add to your `opencode.json` (or `.opencode/opencode.json`):

```json
{
  "plugin": [
    "file:///absolute/path/to/TUI%20theme/batman-world"
  ]
}
```

Then activate the Gotham theme:

```
/theme batman
```

You should see the sidebar re-skin to a case file and the prompt placeholder change.

## Dev workflow

```bash
# 1. Clone this repo next to (or near) the opencode source
cd path/to/TUI\ theme/batman-world

# 2. Generate the sound pack (one-time, or after editing scripts/gen-sounds.ts)
bun run sounds

# 3. Run opencode TUI from the opencode source
cd ../../opencode-source/packages/opencode
bun dev
```

The plugin loads over the network — any edit to `index.tsx` or `src/*.tsx` is picked up on the next `bun dev` restart. Sound files in `sounds/` are referenced by relative path; replace them with real assets at any time.

## Replacing the sound pack

The `.wav` files in `sounds/` are **placeholder procedural sounds** (sine sweeps, filtered noise). Drop in real `.wav` files at the same paths and they'll be used instead. Recommended:

| File | Suggested vibe | Length |
|------|----------------|--------|
| `thwip.wav` | Batarang whoosh, sharp high-mid sweep | 150-300ms |
| `thunder.wav` | Low rumble, distant lightning | 500-1000ms |
| `grapple.wav` | Metallic clank or gun-cock | 150-400ms |

Keep them quiet — the host's `attention.volume` is your master gain, default 0.4.

## File map

```
batman-world/
├── package.json              # plugin manifest; ships ../opencode/batman.json as oc-themes
├── tsconfig.json             # bun + jsx preserve + @opentui/solid
├── index.tsx                 # the entry: slots + sound pack + commands
├── src/
│   ├── world.ts              # World type + Gotham defaults + readWorld(api)
│   ├── case-file.tsx         # sidebar_content slot view
│   ├── prompt.tsx            # home_prompt + session_prompt slot view
│   ├── intro.tsx             # /intro command
│   └── memento.tsx           # /memento command
├── scripts/
│   └── gen-sounds.ts         # regenerates the .wav placeholders
└── sounds/
    ├── thwip.wav             # done / subagent_done
    ├── thunder.wav           # error
    └── grapple.wav           # default / permission / question
```

## Theme manifest shape

The plugin reads from `batman.json`'s `_world` block (or a sibling `world.json` if you prefer). See `opencode/batman.json` for the schema. The plugin ships with **Gotham defaults** so it works even if your `batman.json` is older and lacks the `_world` block.

To customize, drop a new JSON in the same theme file:

```json
{
  "vocabulary": {
    "prompt.placeholder": "Your line here, citizen."
  }
}
```

…and edit `src/world.ts` `GOTHAM_DEFAULTS` if you want a different default identity. (For v0.1, the plugin only activates for theme names containing `gotham`, `batman`, or `dark knight`.)

## License

MIT. Sound effects are procedural sine/noise — replace before shipping anything user-facing.
