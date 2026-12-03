import { describe, expect, it } from 'vitest'
import { getAppearanceThemeCardStyles } from '../../components/AppearanceThemeCard/AppearanceThemeCard.styles'

describe('getAppearanceThemeCardStyles (Scaffald/SaaS#1090)', () => {
  const styles = getAppearanceThemeCardStyles('light', 'system', false)

  it('insets the label from the card edges', () => {
    expect(styles.label.paddingHorizontal).toBe(12)
    expect(styles.label.paddingVertical).toBe(8)
  })

  it('lets a caller narrow the card: the preview fills it and the height follows content', () => {
    expect(styles.container.width).toBe(160)
    expect(styles.container.height).toBeUndefined()
    expect(styles.preview.width).toBe('100%')
  })

  it('keeps the selected border', () => {
    // On web the selected edge is a 1px border doubled by a 1px ring, so the
    // width never changes and nothing shifts on selection (Scaffald/SaaS#1483).
    const selected = getAppearanceThemeCardStyles('light', 'light', true).container
    expect(selected.borderWidth).toBe(1)
    expect((selected as { boxShadow?: string }).boxShadow).toMatch(/^0 0 0 1px /)
    expect(styles.container.borderWidth).toBe(1)
  })
})
