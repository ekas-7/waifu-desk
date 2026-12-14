export type Mood = 'idle' | 'thinking' | 'working' | 'happy' | 'worried' | 'sleepy' | 'patted'
export type Scene = { mood: Mood; line: string }

declare module 'claude-code' {
  interface PluginState {
    annie: { scene: Scene; pats: number }
  }
}
