import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'annie',
  component: 'Pane',
  requestId: 'annie',
  props: { title: 'Annie', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const

test('Annie draws on every surface and counts a head pat', async ($, on) => {
  on('env.get', () => ({ value: '/home/u' }))
  on('fs.exists', () => ({ value: false }))
  on('clock.after', () => ({ deny: 'no timers in tests' }))
  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /Head pats/ }))?.text).toContain('Head pats:')
    await ui.unmount()
  }
})

test('Annie reacts to work, failure and a pat', async ($, on) => {
  const state = new Map<string, { value: unknown; version: number }>()
  on('state.get', (_, e: any) => ({ value: state.get(e.key) ?? { value: undefined, version: 0 } }))
  on('state.set', (_, e: any) => {
    const version = (state.get(e.key)?.version ?? 0) + 1
    state.set(e.key, { value: e.value, version })
    return { value: { isSet: true, version } }
  })
  on('env.get', () => ({ value: '/home/u' }))
  on('fs.exists', () => ({ value: false }))
  on('clock.after', () => ({ deny: 'no timers in tests' }))
  on('tool.call', () => ({ result: {}, isError: true }))


  await $.tool.call({ tool: 'Bash', command: 'false' })
  let ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Svg' }))?.props.alt).toBe('Annie looks worried')
  await ui.press({ key: 'pat' })
  await ui.unmount()
  // The stubbed state redraws nothing by itself, so draw afresh.
  ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Svg' }))?.props.alt).toBe('Annie looks patted')
  await ui.unmount()
})

test('your own frames replace Annie', async ($, on) => {
  on('env.get', () => ({ value: '/home/u' }))
  on('fs.exists', () => ({ value: true }))
  on('fs.read', () => ({ value: { base64: 'AAAA' } }))
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Svg' }))?.props.alt).toBe('Your sprite looks idle')
  await ui.unmount()
})
