/**
 * Form — Form, Fieldset, FormField, FormRow and FormActions composed into a
 * settings-style form. Check the 390px phone shot for wrapping.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { Form, Fieldset, FormField, FormRow, FormActions } from '../../../components/Form'
import { Input, TextArea } from '../../../components/Input'
import { ResponsiveSelect } from '../../../components/ResponsiveSelect'
import { Button } from '../../../components/Button'
import { Showcase } from '../FieldAnatomy/storyKit'

const meta: Meta<typeof Form> = {
  title: 'Components/Form',
  component: Form,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof Form>

export const CompanyProfile: Story = {
  render: () => (
    <Showcase width={560}>
      <Form gap={32}>
        <Fieldset legend="Company" description="How you appear to candidates.">
          <Input label="Company name" value="Reyes & Sons Electric" required />
          <FormRow>
            <Input label="Website" externalAddon="https://" placeholder="example.com" style={{ flex: 1 }} fullWidth={false} />
            <ResponsiveSelect
              label="Size"
              value="11-50"
              options={[
                { value: '1-10', label: '1–10' },
                { value: '11-50', label: '11–50' },
                { value: '51-200', label: '51–200' },
              ]}
              onValueChange={() => {}}
            />
          </FormRow>
          <TextArea label="About" rows={3} helperText="Two or three sentences is plenty." />
        </Fieldset>
        <Fieldset legend="Billing contact" disabled description="Managed by your account owner.">
          <FormField label="Billing email" helperText="Invoices go here.">
            <Input value="billing@reyes.example" disabled />
          </FormField>
        </Fieldset>
        <Fieldset legend="Validation">
          <FormField label="Tax ID" required error="Enter a 9-digit EIN">
            <Input value="12-34" error />
          </FormField>
        </Fieldset>
        <FormActions>
          <Button variant="outline" color="gray" size="sm">
            Cancel
          </Button>
          <Button size="sm">Save changes</Button>
        </FormActions>
      </Form>
    </Showcase>
  ),
}
