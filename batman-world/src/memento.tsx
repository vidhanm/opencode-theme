import { createSignal } from "solid-js"
import type { TuiPluginApi } from "@opencode-ai/plugin/tui"
import type { World } from "./world"

function buildMemento(api: TuiPluginApi, world: World): string {
  const session = api.state.session
  const path = api.state.path
  const date = new Date().toISOString().slice(0, 19).replace("T", " ")
  const sessions = session.count()
  const width = 60
  const top = "  ┌" + "─".repeat(width) + "┐"
  const bottom = "  └" + "─".repeat(width) + "┘"
  const sep = "  ├" + "─".repeat(width) + "┤"
  const line = (label: string, value: string) => {
    const l = `│  ${label.padEnd(14)}`
    const v = value.slice(0, width - 16).padEnd(width - 16)
    return "  " + l + v + "│"
  }
  return [
    "",
    top,
    "  │" + "  GOTHAM — CASE MEMENTO".padEnd(width + 1) + "│",
    sep,
    line("date", date),
    line("world", world.name + " v" + world.version),
    line("directory", path.directory || "~"),
    line("branch", api.state.vcs?.branch ?? "—"),
    line("opencode", api.app.version),
    line("cases", `${sessions}`),
    sep,
    "  │" + "  " + world.tagline.slice(0, width - 1).padEnd(width - 1) + "│",
    "  │" + "  " + world.intro.slice(0, width - 1).padEnd(width - 1) + "│",
    bottom,
    "",
  ].join("\n")
}

export function showMemento(api: TuiPluginApi, world: World) {
  const text = buildMemento(api, world)
  const [copied, setCopied] = createSignal(false)
  const [error, setError] = createSignal<string | undefined>(undefined)

  async function copy() {
    setError(undefined)
    try {
      const proc = Bun.spawn(["clip"], { stdin: "pipe" })
      await proc.stdin.write(new TextEncoder().encode(text))
      await proc.stdin.end()
      await proc.exited
      setCopied(true)
      api.ui.toast({ variant: "success", message: "Memento copied to clipboard." })
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      setError(msg)
      api.ui.toast({ variant: "error", message: "Clipboard unavailable: " + msg })
    }
  }

  const lines = text.split("\n")

  api.ui.dialog.replace(
    () => (
      <box flexDirection="column" paddingLeft={2} paddingRight={2} paddingTop={1} paddingBottom={1} gap={1}>
        <text fg={api.theme.current.primary}><b>CASE MEMENTO</b></text>
        {lines.map((line) => (
          <text fg={api.theme.current.text}>{line || " "}</text>
        ))}
        <box flexDirection="row" gap={2} marginTop={1}>
          <text
            fg={copied() ? api.theme.current.success : api.theme.current.text}
            onMouseDown={copy}
          >
            {copied() ? "✓ Copied" : "[click] copy to clipboard"}
          </text>
          <text fg={api.theme.current.textMuted}>[esc] close</text>
        </box>
        {error() ? (
          <text fg={api.theme.current.error}>{error()}</text>
        ) : null}
      </box>
    ),
    () => {
      api.ui.dialog.clear()
    },
  )
}
