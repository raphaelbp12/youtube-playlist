// @vitest-environment jsdom
import { MantineProvider } from '@mantine/core'
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { LoopControls } from './LoopControls'
import { NudgeButtons } from './NudgeButtons'

interface ButtonProps {
  'aria-label': string
  disabled?: boolean
  onClick: () => void
}

/** Collects the props of every element carrying an onClick, without needing a DOM. */
function findButtons(node: ReactNode): ButtonProps[] {
  if (!isValidElement(node)) return []
  const props = node.props as { children?: ReactNode } & Partial<ButtonProps>
  const own = props.onClick ? [props as ButtonProps] : []
  return [...own, ...Children.toArray(props.children).flatMap(findButtons)]
}

describe('NudgeButtons', () => {
  it('has a minus and a plus button for each of 10, 1, 0.5 and 0.01 seconds', () => {
    const onNudge = vi.fn()
    const buttons = findButtons(NudgeButtons({ label: 'Start', onNudge }) as ReactElement)
    expect(buttons.map((b) => b['aria-label'])).toEqual([
      'Start -10s', 'Start +10s',
      'Start -1s', 'Start +1s',
      'Start -0.5s', 'Start +0.5s',
      'Start -0.01s', 'Start +0.01s',
    ])
  })

  it('nudges by the signed step once per click', () => {
    const onNudge = vi.fn()
    const buttons = findButtons(NudgeButtons({ label: 'End', onNudge }) as ReactElement)
    const expected = [-10, 10, -1, 1, -0.5, 0.5, -0.01, 0.01]
    buttons.forEach((button, i) => {
      onNudge.mockClear()
      button.onClick()
      expect(onNudge).toHaveBeenCalledTimes(1)
      expect(onNudge).toHaveBeenCalledWith(expected[i])
    })
  })

  it('disables every button when disabled', () => {
    const buttons = findButtons(NudgeButtons({ label: 'Start', disabled: true, onNudge: vi.fn() }) as ReactElement)
    expect(buttons).toHaveLength(8)
    expect(buttons.every((b) => b.disabled)).toBe(true)
  })
})

describe('LoopControls nudge rows', () => {
  const renderMarkup = (disabled: boolean) =>
    renderToStaticMarkup(
      <MantineProvider>
        <LoopControls
          range={{ start: 10, end: 20 }}
          duration={100}
          repeats={1}
          playsDone={0}
          disabled={disabled}
          onChange={vi.fn()}
          onRepeatsChange={vi.fn()}
        />
      </MantineProvider>,
    )

  it('renders all 16 labelled buttons', () => {
    const html = renderMarkup(false)
    for (const edge of ['Start', 'End']) {
      for (const step of ['10s', '1s', '0.5s', '0.01s']) {
        expect(html).toContain(`aria-label="${edge} -${step}"`)
        expect(html).toContain(`aria-label="${edge} +${step}"`)
      }
    }
    expect(html.match(/aria-label="(Start|End) [+-]/g)).toHaveLength(16)
  })

  it('disables the nudge buttons when the controls are disabled', () => {
    const html = renderMarkup(true)
    const tags = html.match(/<button[^>]*aria-label="(Start|End) [+-][^>]*>/g) ?? []
    expect(tags).toHaveLength(16)
    expect(tags.every((t) => /disabled/.test(t))).toBe(true)
  })
})

describe('LoopControls nudge clicks', () => {
  beforeAll(() => {
    window.matchMedia ??= ((query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
      onchange: null,
    })) as unknown as typeof window.matchMedia
    globalThis.ResizeObserver ??= class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  })
  afterEach(cleanup)

  const setup = (range: { start: number; end: number }) => {
    const onChange = vi.fn()
    const onChangeEnd = vi.fn()
    render(
      <MantineProvider>
        <LoopControls
          range={range}
          duration={100}
          repeats={1}
          playsDone={0}
          onChange={onChange}
          onChangeEnd={onChangeEnd}
          onRepeatsChange={vi.fn()}
        />
      </MantineProvider>,
    )
    return { onChange, onChangeEnd }
  }

  const steps = [10, 1, 0.5, 0.01]

  it.each(['Start', 'End'] as const)('each %s button changes only that field by its step, once per click', (edge) => {
    const { onChange, onChangeEnd } = setup({ start: 40, end: 60 })
    let calls = 0
    for (const step of steps) {
      for (const sign of [-1, 1]) {
        const label = `${edge} ${sign < 0 ? '-' : '+'}${step}s`
        fireEvent.click(screen.getByRole('button', { name: label }))
        calls += 1
        expect(onChangeEnd).toHaveBeenCalledTimes(calls)
        expect(onChange).toHaveBeenCalledTimes(calls)
        const expected =
          edge === 'Start'
            ? { start: Math.round((40 + sign * step) * 100) / 100, end: 60 }
            : { start: 40, end: Math.round((60 + sign * step) * 100) / 100 }
        expect(onChangeEnd).toHaveBeenLastCalledWith(expected)
      }
    }
    expect(calls).toBe(8)
  })

  it('clamps at 0, the video end and the minimum length', () => {
    let r = setup({ start: 3, end: 20 })
    fireEvent.click(screen.getByRole('button', { name: 'Start -10s' }))
    expect(r.onChangeEnd).toHaveBeenCalledTimes(1)
    expect(r.onChangeEnd).toHaveBeenCalledWith({ start: 0, end: 20 })
    cleanup()

    r = setup({ start: 10, end: 95 })
    fireEvent.click(screen.getByRole('button', { name: 'End +10s' }))
    expect(r.onChangeEnd).toHaveBeenCalledWith({ start: 10, end: 100 })
    cleanup()

    r = setup({ start: 10, end: 20 })
    fireEvent.click(screen.getByRole('button', { name: 'Start +10s' }))
    expect(r.onChangeEnd).toHaveBeenCalledWith({ start: 19.5, end: 20 })
    cleanup()

    r = setup({ start: 10, end: 20 })
    fireEvent.click(screen.getByRole('button', { name: 'End -10s' }))
    expect(r.onChangeEnd).toHaveBeenCalledWith({ start: 9.5, end: 10 })
  })
})
