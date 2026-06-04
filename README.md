# TUI Themes

Batman-themed color schemes for TUI coding applications. Dark Knight noir — pure black, charcoal, bat-yellow accent.

## Progress

- [x] Batman theme for OpenCode
- [ ] Batman theme for other TUI coding apps (lazygit, btop, k9s, delta, etc.)

## Structure

```
.
├── opencode/       # OpenCode theme files
│   ├── batman.json
│   └── README.md
├── other-tuis/     # Themes for other TUI apps
└── README.md
```

## Quick start

```bash
# OpenCode
mkdir -p ~/.config/opencode/themes
cp opencode/batman.json ~/.config/opencode/themes/
```

In OpenCode, run `/theme` and select `batman`.

See [`opencode/README.md`](opencode/README.md) for the full palette and design notes.
