import type { CollectionConfig } from 'payload'
import { administrators, appAuthenticated } from '@/access/appAccess'

export const BedSpaces: CollectionConfig = {
  slug: 'bed-spaces',
  admin: { useAsTitle: 'bedLabel', group: 'Accommodation' },
  access: { create: administrators, read: appAuthenticated, update: administrators, delete: administrators },
  fields: [
    { name: 'hostel', type: 'relationship', relationTo: 'hostels', required: true, index: true },
    { name: 'room', type: 'relationship', relationTo: 'rooms', required: true, index: true },
    { name: 'bedLabel', type: 'text', required: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'available',
      index: true,
      options: ['available', 'reserved', 'occupied', 'maintenance', 'inactive'],
    },
  ],
}
