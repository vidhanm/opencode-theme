import type { TuiPlugin, TuiPluginModule } from "@opencode-ai/plugin/tui"
import { readWorld } from "./src/world"
import { CaseFileSidebar } from "./src/case-file"
import { ThemedPrompt } from "./src/prompt"
import { showIntro } from "./src/intro"
import { showMemento } from "./src/memento"
import path from "path"
import { fileURLToPath } from "url"

const id = "batman-world"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const tui: TuiPlugin = async (api) => {
  const world = readWorld(api)
  if (!world) {
    api.ui.toast({
      variant: "warning",
      message: "batman-world: no Gotham theme found. Install batman.json and select it.",
    })
    return
  }

  api.slots.register({
    order: 200,
    slots: {
      sidebar_content(_slotCtx, props) {
        return <CaseFileSidebar api={api} session_id={props.session_id} world={world} />
      },
      home_prompt(_slotCtx, props) {
        return <ThemedPrompt api={api} world={world} host={props} />
      },
      session_prompt(_slotCtx, props) {
        return <ThemedPrompt api={api} world={world} host={props} />
      },
    },
  })

  if (world.sound?.packId && world.sound?.files) {
    const sounds: Record<string, string> = {}
    for (const [key, rel] of Object.entries(world.sound.files)) {
      if (typeof rel === "string" && rel.length > 0) sounds[key] = rel
    }
    if (Object.keys(sounds).length > 0) {
      api.attention.soundboard.registerPack({
        id: world.sound.packId,
        name: world.sound.packName ?? world.name,
        sounds,
      })
    }
  }

  api.keymap.registerLayer({
    commands: [
      {
        name: "batman.intro",
        title: "Gotham intro",
        category: "Theme",
        namespace: "palette",
        slashName: "intro",
        slashAliases: ["gotham"],
        run() {
          showIntro(api, world)
        },
      },
      {
        name: "batman.memento",
        title: "Save memento",
        category: "Theme",
        namespace: "palette",
        slashName: "memento",
        run() {
          showMemento(api, world)
        },
      },
    ],
  })

  api.kv.set("batman_world.installed", true)
}

const plugin: TuiPluginModule = {
  id,
  tui,
}

export default plugin
