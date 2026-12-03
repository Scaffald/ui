/**
 * Address — autocomplete, the full manual form and a location list. The
 * provider is a fake in-memory geocoder so the story works offline.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { AddressAutocomplete, AddressForm, LocationListInput } from '../../../components/Address'
import type { AddressResult, GeocodingProvider } from '../../../components/Address'
import { Section, Showcase } from '../FieldAnatomy/storyKit'

const fake: AddressResult[] = [
  {
    id: '1',
    formattedAddress: '1200 Main St, Lansing, MI 48933',
    streetAddress: '1200 Main St',
    locality: 'Lansing',
    administrativeAreaLevel1: 'Michigan',
    stateAbbreviation: 'MI',
    postalCode: '48933',
    country: 'United States',
    countryCode: 'US',
  } as AddressResult,
]
const provider: GeocodingProvider = {
  search: async (q) => fake.filter((a) => a.formattedAddress.toLowerCase().includes(q.toLowerCase())),
}

const meta: Meta<typeof AddressForm> = {
  title: 'Components/Address',
  component: AddressForm,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof AddressForm>

export const Autocomplete: Story = {
  render: () => (
    <Showcase width={420}>
      <Section title="Autocomplete">
        <AddressAutocomplete provider={provider} placeholder="Search job site address" />
      </Section>
      <Section title="Error">
        <AddressAutocomplete provider={provider} value="12" errorMessage="Pick an address from the list" />
      </Section>
      <Section title="Disabled">
        <AddressAutocomplete provider={provider} value="1200 Main St, Lansing, MI" disabled />
      </Section>
    </Showcase>
  ),
}

export const FullForm: Story = {
  render: () => {
    const [addr, setAddr] = useState<Partial<AddressResult>>({
      streetAddress: '1200 Main St',
      locality: 'Lansing',
      stateAbbreviation: 'MI',
      postalCode: '48933',
    })
    return (
      <Showcase width={520}>
        <AddressForm
          mode="full"
          provider={provider}
          addressValue={addr}
          onAddressChange={setAddr}
          lockedCountry="United States"
          stateOptions={[
            { value: 'MI', label: 'MI' },
            { value: 'OH', label: 'OH' },
          ]}
          fieldErrors={{ zip: 'ZIP must be 5 digits' }}
        />
      </Showcase>
    )
  },
}

export const ExpandVariant: Story = {
  render: () => (
    <Showcase width={520}>
      <AddressForm mode="hybrid" manualFieldsVariant="expand" provider={provider} />
    </Showcase>
  ),
}

export const LocationList: Story = {
  render: () => {
    const [value, setValue] = useState(['Lansing, MI', 'Detroit, MI'])
    return (
      <Showcase width={420}>
        <LocationListInput value={value} onChange={setValue} helpText="Up to five places you'll travel to." />
      </Showcase>
    )
  },
}
