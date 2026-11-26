import type { CollectionConfig } from 'payload'
import type { Where } from 'payload'
import { staffField, staffOrAdministrators } from '@/access/appAccess'

export const ComplaintUpdates: CollectionConfig = {
  slug: 'complaint-updates',
  admin: { useAsTitle: 'status', group: 'Complaints' },
  access: {
    create: staffOrAdministrators,
    read: ({ req }) => {
      const user = req.user as { id?: string; collection?: string; role?: string; assignedHostels?: Array<string | { id: string }> } | null
      if (user?.collection === 'admins') return true
      if (user?.collection !== 'users') return false
      if (user.role === 'administrator') return true
      if (user.role === 'student') return { student: { equals: user.id } } as Where
      const hostels = (user.assignedHostels ?? []).map((item) => typeof item === 'string' ? item : item.id)
      return { hostel: { in: hostels.length ? hostels : ['__none__'] } } as Where
    },
    update: () => false,
    delete: () => false,
  },
  fields: [
    { name: 'complaint', type: 'relationship', relationTo: 'complaints', required: true, index: true },
    { name: 'student', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'hostel', type: 'relationship', relationTo: 'hostels', required: true, index: true },
    { name: 'status', type: 'select', required: true, options: ['received', 'in-progress', 'awaiting-information', 'resolved', 'closed'] },
    { name: 'publicResponse', type: 'textarea', required: true },
    { name: 'internalNotes', type: 'textarea', access: { read: staffField } },
    { name: 'updatedBy', type: 'relationship', relationTo: 'users', required: true },
  ],
  timestamps: true,
}
