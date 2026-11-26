import type { CollectionConfig } from 'payload'
import { ownRecord, staffOrAdministrators } from '@/access/appAccess'

export const Notifications: CollectionConfig = {
  slug: 'notifications',
  admin: { useAsTitle: 'title', group: 'Communication' },
  access: { create: staffOrAdministrators, read: ownRecord('recipient'), update: ownRecord('recipient'), delete: ownRecord('recipient') },
  fields: [
    { name: 'recipient', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'title', type: 'text', required: true },
    { name: 'message', type: 'textarea', required: true },
    { name: 'read', type: 'checkbox', defaultValue: false, index: true },
  ],
  timestamps: true,
}
