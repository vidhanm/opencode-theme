# Batman — OpenCode Theme

Dark Knight noir. Pure black, charcoal panels, bat-yellow accent. Ships with a **Gotham world layer** that re-skins the sidebar, prompt placeholder, session ID, and sound pack.

## Install (colors only)

**User-wide:**

```bash
mkdir -p ~/.config/opencode/themes
cp batman.json ~/.config/opencode/themes/batman.json
```

**Project-only:**

```bash
mkdir -p .opencode/themes
cp batman.json .opencode/themes/batman.json
```

## Install (with the Gotham world plugin)

For the full experience (case-file sidebar, themed prompt placeholder, sound pack, `/intro` and `/memento` commands), install the plugin:

```
/plugin install file:///absolute/path/to/TUI%20theme/batman-world
```

See [`../batman-world/README.md`](../batman-world/README.md) for details.

## Activate

In OpenCode, run `/theme` and select `batman`.

Or set in `tui.json`:

```json
{ "theme": "batman" }
```

## Requirements

Terminal with truecolor support. Check with:

```bash
echo $COLORTERM   # should print: truecolor or 24bit
```

## Palette

| Name | Hex | Role |
|---|---|---|
| `gotham` | `#0A0A0A` | Background — near-black |
| `wayne` | `#141414` | Panel background |
| `shadow` | `#1C1C1C` | Element background |
| `cobble` | `#2A2A2A` | Border |
| `grit` | `#3D3D3D` | Comments (hides in shadow) |
| `night` | `#5A5A5A` | Muted text |
| `alfred` | `#A0A0A0` | Operator / secondary text |
| `fog` | `#D9D9D9` | Main text |
| `chalk` | `#EDEDED` | Function names |
| `batarang` | `#F5C518` | **Primary** — the bat signal |
| `signal` | `#FFE066` | Accent / type highlights |
| `gold` | `#C9A227` | Secondary |
| `blood` | `#DC143C` | Error |
| `beacon` | `#FF8C00` | Warning |
| `jade` | `#7FB069` | Success / strings |
| `steel` | `#4A6FA5` | Info / links |
| `parchment` | `#A89F8C` | Variables |
| `plum` | `#9B7EBD` | Numbers |

## Design notes

- Background is `#0A0A0A` instead of pure `#000000` — slightly less harsh on the eyes during long sessions
- Comments are dark slate (`#3D3D3D`) so they "hide in the shadows" — same energy as Gotham at night
- The bat-yellow primary (`batarang`) is desaturated to avoid burning your retinas during long sessions
- No neon green — Batman doesn't use neon. Success is a muted jade.
- Numbers get a subtle plum — a rare accent color that doesn't clash with the yellow/green palette
