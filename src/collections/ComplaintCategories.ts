import type { CollectionConfig } from 'payload'
import { administrators, appAuthenticated } from '@/access/appAccess'

export const ComplaintCategories: CollectionConfig = {
  slug: 'complaint-categories',
  admin: { useAsTitle: 'name', group: 'Complaints' },
  access: { create: administrators, read: appAuthenticated, update: administrators, delete: administrators },
  fields: [
    { name: 'name', type: 'text', required: true, unique: true },
    { name: 'active', type: 'checkbox', defaultValue: true },
    { name: 'defaultPriority', type: 'select', defaultValue: 'normal', options: ['normal', 'urgent'] },
  ],
}
