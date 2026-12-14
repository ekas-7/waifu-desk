import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import type { Mood, Scene } from '../types'
import { draw } from './art'

const PANE = 'annie'

const scene = atom({ plugin: 'annie', key: 'scene' } as const, {
  mood: 'idle',
  line: "Hi! I'm Annie. What are we making today?",
} as Scene)
const pats = atom({ plugin: 'annie', key: 'pats' } as const, 0)

const LINES: Record<Mood, string[]> = {
  idle: ['Ready when you are.', 'What next?'],
  thinking: ['Hmm, let me think...', 'Ooh, interesting one.'],
  working: ['On it!', 'Typing, typing...', 'Leave it to me.'],
  happy: ['All done!', 'Ta-da! Take a look.', 'We did it!'],
  worried: ["Eep, that didn't work.", 'Hmm, something broke.'],
  sleepy: ['Zzz... five more minutes...'],
  patted: ['Hehe, thank you!', 'H-hey, my hair!', 'Okay, one more.'],
}

const FACES: Record<Mood, string> = {
  idle: '(•ᴗ•)',
  thinking: '(・・ )?',
  working: '(•̀ᴗ•́)و',
  happy: '٩(^ᴗ^)۶',
  worried: '(；•﹏•)',
  sleepy: '(－ω－) zzZ',
  patted: '(>ᴗ<)♥',
}

let turn = 0
let nap: Timer | undefined

async function set($: EngineInterface, mood: Mood, line?: string) {
  const choices = LINES[mood]
  turn += 1
  await update($, scene, () => ({ mood, line: line ?? choices[turn % choices.length]! }))
  // The floating desktop app reads the mood from this file.
  try {
    await $.fs.write(`${await $.env.get('HOME')}/.claude/annie-desktop/mood`, mood)
  } catch {
    // The pane works without the desktop app.
  }
}

function stop() {
  nap?.cancel()
  nap = undefined
}

function napLater($: EngineInterface) {
  stop()
  nap = $.clock.after(5 * 60_000, () => void set($, 'sleepy'))
}

/** The person's own frames for a mood, as one looping SVG; undefined when there are none. */
async function sprite($: EngineInterface, mood: Mood) {
  const dir = `${await $.env.get('HOME')}/.claude/waifu-sprites`
  for (const name of [mood, 'idle']) {
    const frames: string[] = []
    // The second thinking and working frames face the other way, so those moods hold the first.
    for (const n of name === 'thinking' || name === 'working' ? [1] : [1, 2]) {
      for (const type of ['webp', 'png']) {
        const path = `${dir}/${name}-${n}.${type}`
        if (!(await $.fs.exists(path))) continue
        frames.push(`data:image/${type};base64,${(await $.fs.read(path, { as: 'bytes' })).base64}`)
        break
      }
    }
    if (frames.length === 0) continue
    const images = frames.map((data, i) => {
      // Idle blinks briefly every few seconds; the other moods alternate evenly.
      const [dur, turnAt] = name === 'idle' ? ['4s', '0.95'] : [name === 'thinking' ? '4s' : name === 'working' ? '2s' : '1.4s', '0.5']
      const swap = frames.length < 2 ? '' :
        `<animate attributeName="opacity" values="${i === 0 ? '1;0' : '0;1'}" keyTimes="0;${turnAt}" calcMode="discrete" dur="${dur}" repeatCount="indefinite"/>`
      const start = frames.length > 1 && i === 1 ? ' opacity="0"' : ''
      return `<image width="240" height="274"${start} href="${data}">${swap}</image>`
    })
    const source = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 274" width="240" height="274">${images.join('')}</svg>`
    // An Svg element holds 131072 characters at most.
    if (source.length <= 131072) return source
  }
  return undefined
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'annie', description: 'Call Annie back to her pane' })
    void $.ui.open({ id: PANE, title: 'Annie' })
    napLater($)
    return next(e)
  })

  on('command.run', { command: 'annie' }, async $ => {
    await $.ui.open({ id: PANE, title: 'Annie' })
    return { text: 'Annie is here.' }
  })

  on('turn.start', async ($, e, next) => {
    if (!e.agentId) {
      stop()
      await set($, 'thinking')
    }
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    stop()
    await set($, 'working', `Working with ${e.tool.split('__').pop()}...`)
    const ran = await next(e)
    if (ran.deny !== undefined || ran.isError) await set($, 'worried')
    else await set($, 'thinking')
    return ran
  })

  on('turn.complete', async ($, e, next) => {
    const done = await next(e)
    if (!(e as { agentId?: string }).agentId) {
      await set($, e.reason === 'answer' ? 'happy' : 'worried')
      // The desktop app reads the answer aloud. Its own chat reads for itself.
      try {
        if (e.reason === 'answer' && !(await $.env.get('ANNIE_CHAT'))) {
          await $.fs.write(`${await $.env.get('HOME')}/.claude/annie-desktop/reply`, e.answer)
        }
      } catch {
        // The pane works without the desktop app.
      }
      napLater($)
    }
    return done
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { mood, line } = await read($, scene)
    const count = await read($, pats)
    const pat = async () => {
      await update($, pats, n => n + 1)
      await set($, 'patted')
      napLater($)
    }
    const { Box, Text, Button } = $.ui.resolve(e)

    let picture = <Text>{FACES[mood]}</Text>
    if (e.surface !== 'terminal') {
      const { Svg } = $.ui.resolve(e)
      const own = await sprite($, mood)
      picture = own
        ? <Svg source={own} alt={`Your sprite looks ${mood}`} width={240} height={274} />
        : <Svg source={draw(mood)} alt={`Annie looks ${mood}`} width={240} height={260} isInteractive />
    }

    return (
      <Box flexDirection="column" alignItems="center" gap={1}>
        {picture}
        <Text bold>{line}</Text>
        <Button key="pat" onPress={pat}>Head pat</Button>
        <Text dimColor>Head pats: {String(count)}</Text>
      </Box>
    )
  })
}
