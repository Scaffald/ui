/**
 * ContactsWidget stories (Finance widgets). One component per file: CSF reads only
 * the default export, so a second meta in the same file is silently ignored
 * and its stories render the first file's component (#1552).
 */

import type { Meta, StoryObj } from '@storybook/react'
import { ContactsWidget } from '../../../../components/Widgets/Finance'

const ContactsWidgetMeta = {
  title: 'Widgets/Finance/ContactsWidget',
  component: ContactsWidget,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ContactsWidget>

export default ContactsWidgetMeta

export const Contacts: StoryObj<typeof ContactsWidget> = {
  args: {
    contacts: [
      { id: '1', name: 'John Doe', email: 'john@example.com' },
      { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
      { id: '3', name: 'Bob Johnson', email: 'bob@example.com' },
    ],
  },
}
