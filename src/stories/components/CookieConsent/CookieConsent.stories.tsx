/**
 * CookieConsent stories (Scaffald/SaaS#1483)
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useEffect } from 'react'
import { View } from 'react-native'
import {
  CookieConsentBanner,
  CookieConsentProvider,
  CookiePreferencesDialog,
  useCookieConsent,
} from '../../../components/CookieConsent'
import type { CookieConsentStorage } from '../../../components/CookieConsent/CookieConsent.types'

/** In-memory storage, so every story load starts with no consent recorded. */
function memoryStorage(): CookieConsentStorage {
  const store = new Map<string, string>()
  return {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      store.set(k, v)
    },
    removeItem: (k) => {
      store.delete(k)
    },
  }
}

const meta: Meta = {
  title: 'Components/CookieConsent',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The consent banner on the overlay surface, and the preferences dialog on the modal surface. Accept takes the interactive teal; Reject is a plain outline, never a red danger button.',
      },
    },
  },
}

export default meta

/** The banner as a first-time visitor sees it. */
export const Showcase: StoryObj = {
  name: 'Showcase - banner',
  render: () => (
    <CookieConsentProvider storage={memoryStorage()} storageKey="story-consent">
      <View style={{ height: 560 }}>
        <CookieConsentBanner privacyPolicyUrl="https://example.com/privacy" />
      </View>
    </CookieConsentProvider>
  ),
}

function OpenPreferences() {
  const { openPreferences, isReady } = useCookieConsent()
  useEffect(() => {
    if (isReady) openPreferences()
  }, [isReady, openPreferences])
  return null
}

/** The preferences dialog, open. */
export const Preferences: StoryObj = {
  name: 'Showcase - preferences dialog',
  render: () => (
    <CookieConsentProvider storage={memoryStorage()} storageKey="story-consent-prefs">
      <View style={{ height: 640 }} />
      <OpenPreferences />
      <CookiePreferencesDialog />
    </CookieConsentProvider>
  ),
}
