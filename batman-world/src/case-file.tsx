import { createMemo, For, Show } from "solid-js"
import type { TuiPluginApi } from "@opencode-ai/plugin/tui"
import type { World } from "./world"
import { v } from "./world"

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function formatCaseID(sessionID: string, prefix: string): string {
  const short = sessionID.replace(/^ses_/, "").slice(0, 4)
  return `${prefix}${short}`
}

export function CaseFileSidebar(props: { api: TuiPluginApi; session_id: string; world: World }) {
  const theme = () => props.api.theme.current
  const session = createMemo(() => props.api.state.session.get(props.session_id))
  const messages = createMemo(() => props.api.state.session.messages(props.session_id))
  const mcp = createMemo(() => props.api.state.mcp())
  const lsp = createMemo(() => props.api.state.lsp())

  const tokens = createMemo(() => {
    const last = messages().findLast(
      (m): m is Extract<typeof m, { role: "assistant"; tokens: { output: number } }> =>
        m.role === "assistant" && m.tokens.output > 0,
    )
    if (!last) return 0
    const t = last.tokens
    return t.input + t.output + (t.reasoning ?? 0)
  })

  const cost = createMemo(() => session()?.cost ?? 0)
  const title = createMemo(() => session()?.title ?? v(props.world, "prompt.empty", ""))

  const mcpList = createMemo(() =>
    mcp().map((item) => ({
      name: item.name,
      status: item.status === "connected" ? "online" : "offline",
    })),
  )
  const lspList = createMemo(() => lsp().map((item) => ({ name: item.id, status: item.status })))

  return (
    <box gap={1}>
      <box flexDirection="row" justifyContent="space-between">
        <text fg={theme().text}>
          <b>{v(props.world, "label.session", "Case").toUpperCase()}</b>
        </text>
        <text fg={theme().primary}>{formatCaseID(props.session_id, v(props.world, "session.prefix", "CASE-"))}</text>
      </box>
      <Show when={title()}>
        <text fg={theme().textMuted}>{title()}</text>
      </Show>

      <box marginTop={1} gap={0}>
        <text fg={theme().textMuted}>{v(props.world, "label.cost", "Ledger").toUpperCase()}</text>
        <text fg={theme().text}>
          {tokens().toLocaleString()} LEAKS
        </text>
        <text fg={theme().text}>{money.format(cost())}</text>
      </box>

      <box marginTop={1} gap={0}>
        <text fg={theme().textMuted}>GADGETS</text>
        <Show
          when={mcpList().length > 0}
          fallback={<text fg={theme().textMuted}>none</text>}
        >
          <For each={mcpList()}>
            {(item) => (
              <text fg={theme().text}>
                <span style={{ fg: item.status === "online" ? theme().success : theme().textMuted }}>• </span>
                {item.name} {item.status}
              </text>
            )}
          </For>
        </Show>
      </box>

      <box marginTop={1} gap={0}>
        <text fg={theme().textMuted}>INFORMANTS</text>
        <Show
          when={lspList().length > 0}
          fallback={<text fg={theme().textMuted}>none active</text>}
        >
          <For each={lspList()}>
            {(item) => (
              <text fg={theme().textMuted}>
                {item.name} · {item.status}
              </text>
            )}
          </For>
        </Show>
      </box>

      <box marginTop={1}>
        <text fg={theme().textMuted}>{props.world.tagline}</text>
      </box>
    </box>
  )
}
