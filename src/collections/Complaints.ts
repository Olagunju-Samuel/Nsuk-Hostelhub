import type { CollectionConfig } from 'payload'
import { activeAppUser, administratorField, complaintsRead, complaintsUpdate, staffField, staffOrAdministrators } from '@/access/appAccess'

export const Complaints: CollectionConfig = {
  slug: 'complaints',
  admin: { useAsTitle: 'reference', group: 'Complaints', defaultColumns: ['reference', 'subject', 'status', 'priority'] },
  access: { create: activeAppUser, read: complaintsRead, update: complaintsUpdate, delete: () => false },
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation === 'create' && data) {
          if (req.user?.collection !== 'users' || (req.user as { role?: string }).role !== 'student') {
            throw new Error('Only active student accounts can submit complaints.')
          }
          data.student = req.user?.id
          data.reference = `NSUK-CMP-${Date.now().toString(36).toUpperCase()}`
          data.status = 'submitted'
          const [hostel, category] = await Promise.all([
            req.payload.findByID({ collection: 'hostels', id: data.hostel, overrideAccess: true, depth: 0 }),
            req.payload.findByID({ collection: 'complaint-categories', id: data.category, overrideAccess: true, depth: 0 }),
          ])
          if (!hostel.active || !category.active) throw new Error('Select an active hostel and complaint category.')
        }
        if (operation === 'update' && data && !((req.user as { role?: string } | null)?.role === 'administrator' || req.user?.collection === 'admins')) {
          delete data.status
          delete data.assignedStaff
          delete data.resolutionSummary
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'reference', type: 'text', required: true, unique: true, index: true },
    { name: 'student', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'hostel', type: 'relationship', relationTo: 'hostels', required: true, index: true },
    { name: 'roomInformation', type: 'text' },
    { name: 'category', type: 'relationship', relationTo: 'complaint-categories', required: true, index: true },
    { name: 'subject', type: 'text', required: true, index: true },
    { name: 'description', type: 'textarea', required: true },
    { name: 'priority', type: 'select', required: true, defaultValue: 'normal', options: ['normal', 'urgent'], index: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'submitted',
      index: true,
      options: ['submitted', 'received', 'in-progress', 'awaiting-information', 'resolved', 'closed'],
      access: { create: staffField, update: staffField },
    },
    { name: 'assignedStaff', type: 'relationship', relationTo: 'users', access: { create: staffField, update: administratorField } },
    { name: 'resolutionSummary', type: 'textarea', access: { create: staffField, update: administratorField } },
  ],
  timestamps: true,
}
