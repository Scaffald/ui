import { useEffect, useState } from 'react'
import { View, Text, Platform } from 'react-native'
import { Stack } from '../Layout'
import { Row } from '../Layout'
import { Button } from '../Button'
import { Paragraph } from '../Typography'
import { useCookieConsent } from './CookieConsentProvider'
import { useBottomBarContext } from '../BottomBar/BottomBarProvider'
import { colors } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { fontSize, fontWeight, lineHeight } from '../../tokens/typography'
import { getSurfaceStyle } from '../Card/surface'
import { useThemeContext } from '../../theme'

export interface CookieConsentBannerProps {
  /** Privacy policy URL for the link in the description */
  privacyPolicyUrl?: string
  /** Container style (e.g. for maxWidth) */
  style?: { maxWidth?: number; [key: string]: unknown }
}

export function CookieConsentBanner({
  privacyPolicyUrl,
  style: styleProp,
}: CookieConsentBannerProps) {
  const { shouldShowBanner, acceptAll, rejectAll, openPreferences, isReady, reportBannerHeight } =
    useCookieConsent()
  const [pendingAction, setPendingAction] = useState<'accept' | 'reject' | null>(null)
  const { theme } = useThemeContext()
  // The phone tab bar is absolutely positioned at the bottom too, and this
  // banner's zIndex 1000 puts it on top — so on mobile the consent card sat
  // squarely over the primary navigation until somebody dismissed it. The bar
  // publishes its own height here (0 on desktop, and 0 when no provider is
  // mounted, so this is a no-op everywhere else).
  const { navBarHeight } = useBottomBarContext()
  const [measuredHeight, setMeasuredHeight] = useState(0)

  // What callers offset their content by, so it has to be the space the banner
  // actually occupies measured from the bottom of the screen — which now
  // includes the tab bar it sits above. Reported from an effect rather than
  // straight out of onLayout: onLayout only fires when the card itself
  // re-lays-out, so a nav bar that appears or changes height afterwards would
  // leave the reported figure stale.
  useEffect(() => {
    reportBannerHeight(measuredHeight + spacing[16] + navBarHeight)
  }, [measuredHeight, navBarHeight, reportBannerHeight])

  const isVisible = isReady && shouldShowBanner

  const isWeb = Platform.OS === 'web'
  const maxWidth = styleProp?.maxWidth ?? 500

  const titleColor = colors.text[theme].primary
  const bodyColor = colors.text[theme].secondary
  const linkColor = colors.text[theme].emphasis

  // Hidden means gone: `display: none` plus `aria-hidden`, not `opacity: 0`.
  // An opacity-0 card is still in the accessibility tree and the tab order —
  // three focusable buttons and a heading on every page after consent, and the
  // reason "did the banner hide?" probes kept answering no (#452). Rendering
  // it unconditionally is still right for hydration (see the provider): the
  // server and the client's first render both have isReady false, so both
  // emit the hidden card.
  return (
    <View
      testID="cookie-consent-banner"
      pointerEvents={isVisible ? 'box-none' : 'none'}
      aria-hidden={!isVisible}
      style={{
        position: 'absolute',
        bottom: spacing[16] + navBarHeight,
        left: 0,
        right: 0,
        zIndex: 1000,
        paddingHorizontal: spacing[8],
        alignItems: 'center',
        display: isVisible ? 'flex' : 'none',
      }}
    >
      <View
        onLayout={(e) => setMeasuredHeight(e.nativeEvent.layout.height)}
        role="region"
        aria-label="Cookie consent"
        style={{
          width: '100%',
          maxWidth,
          // The overlay level of the shared surface language.
          ...getSurfaceStyle(theme, 'overlay'),
          padding: spacing[16],
        }}
      >
        <Stack gap={spacing[12]}>
          <Stack gap={spacing[8]}>
            {/* Not a heading: as an <h6> after a page's <h1>/<h2> it broke
                the heading order on every page (Lighthouse `heading-order`,
                #774), and a consent card is a labelled region, not a section
                of the document. */}
            <Text
              style={{ color: titleColor, fontSize: fontSize.md, lineHeight: lineHeight.md, fontWeight: fontWeight.semibold }}
              accessibilityRole="text"
            >
              This site uses cookies
            </Text>
            <Paragraph size="sm" style={{ color: bodyColor }}>
              We use cookies to make things work smoothly and help us learn.
              {privacyPolicyUrl ? (
                <>
                  {' '}
                  <Text
                    style={{ color: linkColor, textDecorationLine: 'underline' }}
                    onPress={() => isWeb && window.open(privacyPolicyUrl, '_blank')}
                  >
                    Review our privacy policy
                  </Text>
                  {' to learn more.'}
                </>
              ) : null}
            </Paragraph>
          </Stack>
          <Row gap={spacing[8]} justify="space-between" align="center" style={{ flexWrap: 'wrap' }}>
            {/* Accept and Reject sit side by side with identical weight:
                refusing consent must be as easy and as prominent as giving it,
                so neither is the filled call to action. No traffic-light
                green or "danger" red either: declining is not an error. */}
            <Button variant="text" color="gray" size="md" onPress={openPreferences}>
              Manage
            </Button>
            <Row gap={spacing[8]}>
              <Button
                color="gray"
                variant="outline"
                size="md"
                onPress={async () => {
                  setPendingAction('accept')
                  try {
                    await acceptAll()
                  } finally {
                    setPendingAction(null)
                  }
                }}
                disabled={pendingAction !== null}
              >
                Accept
              </Button>
              <Button
                color="gray"
                variant="outline"
                size="md"
                onPress={async () => {
                  setPendingAction('reject')
                  try {
                    await rejectAll()
                  } finally {
                    setPendingAction(null)
                  }
                }}
                disabled={pendingAction !== null}
              >
                Reject
              </Button>
            </Row>
          </Row>
        </Stack>
      </View>
    </View>
  )
}
