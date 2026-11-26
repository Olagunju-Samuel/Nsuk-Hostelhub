import type { CollectionConfig } from 'payload'
import { administrators } from '@/access/appAccess'

export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  admin: { useAsTitle: 'action', group: 'System', defaultColumns: ['action', 'entityType', 'actor', 'createdAt'] },
  access: { create: () => false, read: administrators, update: () => false, delete: () => false },
  fields: [
    { name: 'action', type: 'text', required: true, index: true },
    { name: 'entityType', type: 'text', required: true, index: true },
    { name: 'entityId', type: 'text', required: true, index: true },
    { name: 'actor', type: 'relationship', relationTo: ['users', 'admins'] },
    { name: 'summary', type: 'textarea' },
  ],
  timestamps: true,
}
