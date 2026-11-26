import type { CollectionConfig } from 'payload'
import { administrators, staffOrAdministrators } from '@/access/appAccess'

export const Rooms: CollectionConfig = {
  slug: 'rooms',
  admin: { useAsTitle: 'roomNumber', group: 'Accommodation' },
  access: { create: administrators, read: staffOrAdministrators, update: administrators, delete: administrators },
  fields: [
    { name: 'hostel', type: 'relationship', relationTo: 'hostels', required: true, index: true },
    { name: 'roomNumber', type: 'text', required: true, index: true },
    { name: 'capacity', type: 'number', required: true, min: 1 },
    { name: 'active', type: 'checkbox', defaultValue: true },
  ],
}
