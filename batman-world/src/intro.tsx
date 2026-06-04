import type { TuiPluginApi } from "@opencode-ai/plugin/tui"
import type { World } from "./world"

function buildIntro(world: World): string {
  const border = "─".repeat(54)
  return [
    "",
    "  " + border,
    "  │                                              │",
    "  │   ▓▓▓  GOTHAM  ▓▓▓                           │",
    "  │                                              │",
    "  │   " + world.tagline.padEnd(44) + "│",
    "  │                                              │",
    `  │   ${world.intro.padEnd(44)}│`,
    "  │                                              │",
    "  │            [ ENTER to begin ]                │",
    "  │                                              │",
    "  " + border,
    "",
  ].join("\n")
}

export function showIntro(api: TuiPluginApi, world: World) {
  const text = buildIntro(world)
  const lines = text.split("\n")

  api.ui.dialog.replace(
    () => (
      <box flexDirection="column" paddingLeft={2} paddingRight={2} paddingTop={1} paddingBottom={1}>
        {lines.map((line, i) => (
          <text fg={i < 4 ? api.theme.current.textMuted : api.theme.current.primary}>
            {line || " "}
          </text>
        ))}
        <box marginTop={1}>
          <text fg={api.theme.current.textMuted}>Press </text>
          <text fg={api.theme.current.text}><b>esc</b></text>
          <text fg={api.theme.current.textMuted}> to close.</text>
        </box>
      </box>
    ),
    () => {
      api.kv.set("batman_world.intro_last_played", new Date().toISOString())
    },
  )
}
