/**
 * react-native-svg for tests: each element renders as a plain DOM node of the
 * same name, so a test can find it and read its props. The real package draws
 * through native views that a DOM test environment does not have.
 */
import { createElement, forwardRef, type ReactNode } from 'react'

type SvgProps = { children?: ReactNode; [prop: string]: unknown }

function element(tag: string) {
  const Component = forwardRef<unknown, SvgProps>(({ children, ...props }, ref) =>
    createElement(tag, { ...props, ref }, children)
  )
  Component.displayName = `Svg(${tag})`
  return Component
}

export const Svg = element('svg')
export const Circle = element('circle')
export const ClipPath = element('clipPath')
export const Defs = element('defs')
export const Ellipse = element('ellipse')
export const ForeignObject = element('foreignObject')
export const G = element('g')
export const Image = element('image')
export const Line = element('line')
export const LinearGradient = element('linearGradient')
export const Mask = element('mask')
export const Path = element('path')
export const Pattern = element('pattern')
export const Polygon = element('polygon')
export const Polyline = element('polyline')
export const RadialGradient = element('radialGradient')
export const Rect = element('rect')
export const Stop = element('stop')
const SvgSymbol = element('symbol')
export { SvgSymbol as Symbol }
export const Text = element('text')
export const TextPath = element('textPath')
export const TSpan = element('tspan')
export const Use = element('use')
export const SvgXml = element('svg')

export default Svg
