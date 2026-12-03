/**
 * UploadSurface — headless: it supplies dropzone props and state, the caller
 * draws the surface. This story draws it with the FileUpload drop-zone styles.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { Upload } from 'lucide-react-native'
import { UploadSurface } from '../../../components/UploadSurface'
import { getDropZoneStyle } from '../../../components/FileUpload/FileUpload.styles'
import { useThemeContext } from '../../../theme'
import { typography } from '../../../tokens/typography'
import { Section, Showcase } from '../FieldAnatomy/storyKit'

const meta: Meta<typeof UploadSurface> = {
  title: 'Components/UploadSurface',
  component: UploadSurface,
  parameters: { layout: 'padded' },
}

export default meta
type Story = StoryObj<typeof UploadSurface>

function Surface({ disabled = false }: { disabled?: boolean }) {
  const { theme } = useThemeContext()
  const [last, setLast] = useState<string>()
  return (
    <UploadSurface
      accept="application/pdf"
      disabled={disabled}
      onSelect={async ({ files }) => setLast(files.map((f) => f.name).join(', '))}
    >
      {({ getRootProps, getInputProps, isDragActive }) => {
        const zone = getDropZoneStyle(theme, { dragging: isDragActive, disabled })
        return (
          <div {...(getRootProps() as object)}>
            <input {...(getInputProps() as object)} />
            <View style={zone.container}>
              <View style={zone.iconWell}>
                <Upload size={20} color={zone.iconColor} />
              </View>
              <Text style={{ ...typography.smallMedium, fontSize: 14, color: zone.messageColor }}>
                {isDragActive ? 'Drop to upload' : 'Drop your résumé, or click to browse'}
              </Text>
              <Text style={{ ...typography.small, color: zone.helperColor }}>
                {last ? `Selected: ${last}` : 'PDF up to 10 MB'}
              </Text>
            </View>
          </div>
        )
      }}
    </UploadSurface>
  )
}

export const Default: Story = {
  render: () => (
    <Showcase width={480}>
      <Section title="Enabled">
        <Surface />
      </Section>
      <Section title="Disabled">
        <Surface disabled />
      </Section>
    </Showcase>
  ),
}
