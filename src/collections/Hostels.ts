import type { CollectionConfig } from 'payload'
import { administrators, appAuthenticated } from '@/access/appAccess'

export const Hostels: CollectionConfig = {
  slug: 'hostels',
  admin: { useAsTitle: 'name', group: 'Accommodation', defaultColumns: ['name', 'category', 'active'] },
  access: { create: administrators, read: appAuthenticated, update: administrators, delete: administrators },
  fields: [
    { name: 'name', type: 'text', required: true, unique: true, index: true },
    { name: 'category', type: 'select', required: true, options: ['boys', 'girls'] },
    { name: 'description', type: 'textarea' },
    { name: 'active', type: 'checkbox', defaultValue: true, index: true },
  ],
}
