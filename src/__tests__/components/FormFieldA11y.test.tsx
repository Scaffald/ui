/**
 * A control inside a FormField takes its name from the field's label (#1556).
 */

import React from 'react'
import { render } from '@testing-library/react-native'
import { describe, it, expect } from 'vitest'
import { FormField } from '../../components/Form'
import { Input } from '../../components/Input'
import { RichTextEditor } from '../../components/RichTextEditor'

describe('FormField names its control', () => {
  it('an Input with no label of its own is named by the FormField label', () => {
    const { getByLabelText } = render(
      <FormField label="Company name">
        <Input value="Acme" />
      </FormField>
    )
    expect(getByLabelText('Company name')).toBeTruthy()
  })

  it("the Input's own label still wins", () => {
    const { getByLabelText, queryByLabelText } = render(
      <FormField label="Outer">
        <Input label="Inner" value="" />
      </FormField>
    )
    expect(getByLabelText('Inner')).toBeTruthy()
    expect(queryByLabelText('Outer')).toBeNull()
  })

  it('a RichTextEditor is named by the FormField label', () => {
    const { getByLabelText } = render(
      <FormField label="About the company">
        <RichTextEditor value="" />
      </FormField>
    )
    expect(getByLabelText('About the company')).toBeTruthy()
  })
})
