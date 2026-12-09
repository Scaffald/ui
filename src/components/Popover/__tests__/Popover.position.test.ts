import { describe, expect, it } from 'vitest'

import { calculatePosition } from '../Popover'

const phone = { width: 402, height: 874 }
const panel = { width: 320, height: 260 }

describe('Popover position', () => {
  it('keeps the arrow centred when nothing is clamped', () => {
    const trigger = { x: 0, y: 0, width: 100, height: 40, pageX: 151, pageY: 200 }
    const pos = calculatePosition(trigger, panel, 'bottom', 6, true, phone)
    expect(pos.left).toBe(41)
    expect(pos.arrowLeft).toBe(panel.width / 2 - 8)
  })

  it('carries the arrow back to the trigger when the panel is clamped to the left edge', () => {
    // "Filters & sort" on a phone: a 127pt button at the left margin.
    const trigger = { x: 0, y: 0, width: 127, height: 40, pageX: 16, pageY: 482 }
    const pos = calculatePosition(trigger, panel, 'bottom', 6, true, phone)
    expect(pos.left).toBe(8)
    // The arrow is 16 wide; its centre sits on the trigger's centre.
    expect(pos.left + (pos.arrowLeft as number) + 8).toBe(trigger.pageX + trigger.width / 2)
  })

  it('carries the arrow back when clamped to the right edge', () => {
    const trigger = { x: 0, y: 0, width: 60, height: 40, pageX: 326, pageY: 200 }
    const pos = calculatePosition(trigger, panel, 'bottom', 6, true, phone)
    expect(pos.left).toBe(phone.width - panel.width - 8)
    expect(pos.left + (pos.arrowLeft as number) + 8).toBe(trigger.pageX + trigger.width / 2)
  })

  it('stops the arrow short of the rounded corner', () => {
    const trigger = { x: 0, y: 0, width: 20, height: 40, pageX: 0, pageY: 200 }
    const pos = calculatePosition(trigger, panel, 'bottom', 6, true, phone)
    expect(pos.arrowLeft).toBe(12)
  })

  it('moves a side arrow when the panel is clamped vertically', () => {
    const trigger = { x: 0, y: 0, width: 40, height: 40, pageX: 20, pageY: 20 }
    const pos = calculatePosition(trigger, panel, 'right', 6, true, phone)
    expect(pos.top).toBe(8)
    expect(pos.top + (pos.arrowTop as number) + 8).toBe(trigger.pageY + trigger.height / 2)
  })
})
