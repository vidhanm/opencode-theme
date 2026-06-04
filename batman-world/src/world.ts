import type { TuiPluginApi } from "@opencode-ai/plugin/tui"

export type WorldVocabulary = {
  "label.theme"?: string
  "label.model"?: string
  "label.session"?: string
  "label.cost"?: string
  "tool.build"?: string
  "tool.plan"?: string
  "tool.test"?: string
  "tool.search"?: string
  "tool.commit"?: string
  "status.thinking"?: string
  "status.idle"?: string
  "status.error"?: string
  "status.success"?: string
  "status.tool"?: string
  "session.prefix"?: string
  "session.tagline"?: string
  "prompt.placeholder"?: string
  "prompt.empty"?: string
  "error.toolFailed"?: string
  "error.network"?: string
  "error.rateLimit"?: string
}

export type WorldSound = {
  packId: string
  packName?: string
  files: Record<string, string>
}

export type WorldMascot = {
  frames: {
    idle: string[]
    thinking?: string[]
    success?: string[]
    error?: string[]
  }
}

export type WorldEasterEgg = {
  match: string
  effect: string
}

export type WorldPrompts = {
  normal: string[]
  shell: string[]
}

export type World = {
  id: string
  name: string
  tagline: string
  author?: string
  version: string
  vocabulary: WorldVocabulary
  prompts: WorldPrompts
  sound?: WorldSound
  intro: string
  outro: string
  mascot?: WorldMascot
  easterEggs: WorldEasterEgg[]
}

const GOTHAM_DEFAULTS: World = {
  id: "gotham",
  name: "Gotham",
  tagline: "The night is dark, and full of bugs.",
  version: "0.1.0",
  vocabulary: {
    "label.theme": "Gotham",
    "label.model": "Batcomputer",
    "label.session": "Case",
    "label.cost": "Ledger",
    "tool.build": "Strike",
    "tool.plan": "Investigate",
    "tool.test": "Grapple",
    "tool.search": "Recon",
    "tool.commit": "Seal the case",
    "status.thinking": "Engaging the night…",
    "status.idle": "The city watches.",
    "status.error": "Hostile contact.",
    "status.success": "Case cracked.",
    "status.tool": "Deploying gadget…",
    "session.prefix": "CASE-",
    "session.tagline": "Closed {n} cases, {tokens} leaks plugged.",
    "prompt.placeholder": "What's the case, citizen?",
    "prompt.empty": "The night is quiet. Too quiet.",
    "error.toolFailed": "Gadget jammed.",
    "error.network": "Comms down.",
    "error.rateLimit": "Even Batman waits.",
  },
  prompts: {
    normal: [
      "What's the case, citizen?",
      "The night is dark. State your business.",
      "Speak, and quickly.",
      "The Batcomputer awaits your request.",
      "Another long night in Gotham…",
    ],
    shell: [
      "Execute at your own risk.",
      "Shell online. Stand by.",
      "Run the command. I'll watch.",
    ],
  },
  intro: "Gotham. The night begins. State the case.",
  outro: "Until the next case.",
  easterEggs: [],
}

const IDENTITY_KEYS = ["gotham", "batman", "dark knight", "dark_knight"]

export function readWorld(api: TuiPluginApi): World | undefined {
  const name = api.theme.selected.toLowerCase()
  const matches = IDENTITY_KEYS.some((k) => name.includes(k))
  if (!matches && api.theme.selected !== "batman") {
    return undefined
  }
  const stored = api.kv.get<World | undefined>("batman_world.config", undefined)
  if (stored && stored.id === "gotham") return stored
  return GOTHAM_DEFAULTS
}

export function v(world: World, key: keyof WorldVocabulary, fallback: string): string {
  return world.vocabulary[key] ?? fallback
}
