import type { JSX } from "solid-js"
import type { TuiPluginApi, TuiPromptProps } from "@opencode-ai/plugin/tui"
import type { World } from "./world"

type HostProps = {
  ref?: TuiPromptProps["ref"]
  sessionID?: string
  session_id?: string
  visible?: boolean
  disabled?: boolean
  on_submit?: () => void
  onSubmit?: () => void
  hint?: JSX.Element
  right?: JSX.Element
  showPlaceholder?: boolean
}

export function ThemedPrompt(props: { api: TuiPluginApi; world: World; host: HostProps }) {
  const w = props.world
  const h = props.host
  return (
    <props.api.ui.Prompt
      ref={h.ref}
      sessionID={h.sessionID ?? h.session_id}
      visible={h.visible}
      disabled={h.disabled}
      onSubmit={h.onSubmit ?? h.on_submit}
      hint={h.hint}
      right={h.right}
      showPlaceholder={h.showPlaceholder}
      placeholders={{ normal: w.prompts.normal, shell: w.prompts.shell }}
    />
  )
}
