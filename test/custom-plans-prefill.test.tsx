// @vitest-environment jsdom
/**
 * Custom-plan prefill: the "从当前模型预填" button derives a starter row from
 * the current route's wire facts (baseURL, hostname, apiKeyEnv name), never
 * duplicates an existing entry id, and the full section wires the prefill
 * through to the editor.
 */
import { act, cleanup } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { CustomPlanEditor, type CustomPlanPrefill } from '../src/client/CustomPlanEditor.tsx'
import { UsageSectionCard, type UsageSectionFace } from '../src/client/UsageSectionCard.tsx'
import { emptyTotals, type UsageOverviewView } from '../src/core/types.ts'

// Same store mock contract as plan-bars.test.tsx: the standalone SDK project
// does not install the browser-only client-store runtime.
vi.mock('@deepseek-ai/dsh-client-store', () => ({
  defineStore: (spec: {
    init: () => Record<string, unknown>
    actions: Record<string, (draft: Record<string, unknown>, ...args: unknown[]) => void>
  }) => ({
    create: () => {
      const listeners = new Set<() => void>()
      const state = spec.init()
      const actions: Record<string, (...args: unknown[]) => void> = {}
      for (const [name, action] of Object.entries(spec.actions)) {
        actions[name] = (...args: unknown[]) => {
          action(state, ...args)
          listeners.forEach((listener) => listener())
        }
      }
      return {
        getSnapshot: () => state,
        subscribe: (listener: () => void) => {
          listeners.add(listener)
          return () => {
            listeners.delete(listener)
          }
        },
        actions,
      }
    },
  }),
}))

document.documentElement.lang = 'zh'

const PREFILL: CustomPlanPrefill = {
  id: 'my-gw',
  name: 'My Gateway',
  url: 'https://gw.example.com/v1/',
  allowedHosts: 'gw.example.com',
  tokenEnv: 'MY_GW_API_KEY',
}

function editorHost(props: {
  value?: string
  prefill?: CustomPlanPrefill
  onChange: (next: string) => void
}): { host: HTMLDivElement; root: Root } {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  act(() => {
    root.render(
      createElement(CustomPlanEditor, {
        value: props.value ?? '',
        disabled: false,
        onChange: props.onChange,
        ...(props.prefill !== undefined ? { prefill: props.prefill } : {}),
      }),
    )
  })
  return { host, root }
}

describe('CustomPlanEditor prefill', () => {
  let root: Root | undefined
  afterEach(() => {
    cleanup()
    root?.unmount()
    root = undefined
    vi.restoreAllMocks()
  })

  it('appends one row prefilled from the current model route', () => {
    let saved = ''
    const { host } = editorHost({ prefill: PREFILL, onChange: (next) => { saved = next } })
    const button = host.querySelector<HTMLButtonElement>('[data-dsh-part="custom-plan-prefill"]')
    expect(button).not.toBeNull()
    act(() => {
      button?.click()
    })
    const entry = JSON.parse(saved) as Array<Record<string, unknown>>
    expect(entry).toHaveLength(1)
    expect(entry[0]).toMatchObject({
      id: 'my-gw',
      name: 'My Gateway',
      url: 'https://gw.example.com/v1/',
      allowedHosts: ['gw.example.com'],
      tokenEnv: 'MY_GW_API_KEY',
    })
  })

  it('does not duplicate a row whose id already exists', () => {
    const existing = JSON.stringify([{ id: 'my-gw', name: 'My Gateway', url: 'https://gw.example.com/v1/usage' }])
    const onChange = vi.fn()
    const { host } = editorHost({ value: existing, prefill: PREFILL, onChange })
    const button = host.querySelector<HTMLButtonElement>('[data-dsh-part="custom-plan-prefill"]')
    act(() => {
      button?.click()
    })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('hides the button without a prefill', () => {
    const { host } = editorHost({ onChange: () => {} })
    expect(host.querySelector('[data-dsh-part="custom-plan-prefill"]')).toBeNull()
  })
})

/** Overview fixture whose current route carries the prefill wire facts. */
function overview(): UsageOverviewView {
  return {
    updatedAt: 1,
    current: {
      provider: 'my-gw',
      model: 'deepseek-v4.1-flash',
      source: 'live',
      baseURL: 'https://gw.example.com/v1',
      apiKeyEnv: 'MY_GW_API_KEY',
    },
    providers: [
      {
        provider: 'my-gw',
        displayName: 'My Gateway',
        credential: 'env',
        supported: false,
      },
    ],
    usage: {
      today: { date: '2026-11-27', totals: emptyTotals(), providers: [] },
      days: [],
      range: { from: '2026-10-28', to: '2026-11-27', totals: emptyTotals(), providers: [] },
    },
  }
}

/** Same section harness shape as plan-bars.test.tsx. */
function face(snapshot: UsageOverviewView): Record<string, unknown> {
  const state = { snapshot, status: 'ready' as const, error: null, rangeDays: 30 }
  return {
    view: 'page',
    store: { subscribe: () => () => {}, getSnapshot: () => state },
    poll: () => {},
    refresh: () => {},
    setRangeDays: () => {},
    startStripPolling: () => () => {},
    setCredential: async () => {},
    clearCredential: async () => {},
    settings: {
      getSnapshot: () => ({ status: 'ready', value: { customPlans: '' }, writable: true, revision: 0 }),
      subscribe: () => () => {},
      set: async () => true,
      mutate: async () => true,
    },
  }
}

describe('section prefill wiring', () => {
  let root: Root | undefined
  afterEach(() => {
    cleanup()
    root?.unmount()
    root = undefined
  })

  // Full-section mounts run against every other jsdom test in parallel CI
  // load; the default 5 s occasionally trips there, so this one gets headroom.
  it('prefills a custom-plan row from the current route inside the settings tab', { timeout: 15_000 }, async () => {
    const host = document.createElement('div')
    document.body.append(host)
    const mounted = createRoot(host)
    root = mounted
    act(() => {
      mounted.render(createElement(UsageSectionCard, face(overview()) as never))
    })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30))
    })
    const tab = [...host.querySelectorAll('button')].find((button) => button.textContent === '设置')
    expect(tab).toBeDefined()
    act(() => {
      tab?.click()
    })
    const prefill = host.querySelector<HTMLButtonElement>('[data-dsh-part="custom-plan-prefill"]')
    expect(prefill).not.toBeNull()
    act(() => {
      prefill?.click()
    })
    const entry = host.querySelector('[data-dsh-part="custom-plan-entry"]')
    expect(entry).not.toBeNull()
    const values = [...entry?.querySelectorAll('input') ?? []].map((input) => (input as HTMLInputElement).value)
    expect(values).toContain('my-gw')
    expect(values).toContain('https://gw.example.com/v1/')
    expect(values).toContain('gw.example.com')
    expect(values).toContain('MY_GW_API_KEY')
  })
})
