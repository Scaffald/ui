import { useRef, type ReactElement } from 'react'

/**
 * A component whose identity never changes, drawing whatever `render`
 * returns on the host's latest render.
 *
 * The sheet hooks used to build their component in `useMemo`, keyed on the
 * value it showed. Every keystroke or ticked box therefore produced a new
 * component *type*, so React unmounted the open sheet and mounted another:
 * the native modal was dismissed and presented again, the sheet slid up
 * afresh, and a search field lost focus (and the keyboard) after each
 * character (Scaffald/SaaS#1635).
 *
 * The component must be rendered by the component that called the hook, so
 * that it re-renders whenever its host does. `render` must not call hooks.
 */
export function useStableComponent(render: () => ReactElement): () => ReactElement {
  const latest = useRef(render)
  latest.current = render
  const component = useRef<(() => ReactElement) | null>(null)
  if (component.current === null) {
    component.current = function StableSheet() {
      return latest.current()
    }
  }
  return component.current
}
