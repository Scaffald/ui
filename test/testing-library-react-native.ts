/**
 * @testing-library/react-native for tests that run in a DOM.
 *
 * The kit's tests render through react-native-web, so what they query is a
 * DOM tree. The real library needs React Native's own renderer, which a DOM
 * environment cannot load. This is the DOM testing library with the two
 * React Native event helpers the tests use mapped onto their DOM events.
 */
import { fireEvent as domFireEvent } from '@testing-library/react'

export * from '@testing-library/react'

type Target = Parameters<typeof domFireEvent.click>[0]

export const fireEvent = Object.assign(
  (...args: Parameters<typeof domFireEvent>) => domFireEvent(...args),
  domFireEvent,
  {
    press: (element: Target) => domFireEvent.click(element),
    changeText: (element: Target, text: string) =>
      domFireEvent.change(element, { target: { value: text } }),
  }
)
