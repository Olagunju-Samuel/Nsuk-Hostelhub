import type { CollectionConfig } from 'payload'
import { administrativeField, administrators } from '@/access/appAccess'

const activeAccountField = ({ req }: { req: { user?: { collection?: string; accountStatus?: string } | null } }) =>
  req.user?.collection === 'admins' || (req.user?.collection === 'users' && req.user.accountStatus === 'active')

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 7200,
    maxLoginAttempts: 5,
    lockTime: 600000,
  },
  admin: { useAsTitle: 'fullName', group: 'People' },
  access: {
    create: () => true,
    read: ({ req }) => {
      const user = req.user as { id?: string; collection?: string; role?: string; accountStatus?: string } | null
      if (user?.collection === 'admins') return true
      if (user?.collection !== 'users' || user.accountStatus !== 'active') return false
      return user.role === 'administrator' ? true : { id: { equals: user.id } }
    },
    update: ({ req }) => {
      const user = req.user as { id?: string; collection?: string; role?: string; accountStatus?: string } | null
      if (user?.collection === 'admins') return true
      if (user?.collection !== 'users' || user.accountStatus !== 'active') return false
      return user.role === 'administrator' ? true : { id: { equals: user.id } }
    },
    delete: administrators,
  },
  hooks: {
    beforeValidate: [
      ({ data, operation, req }) => {
        if (operation === 'create' && data && req.user?.collection !== 'admins') {
          data.role = 'student'
          data.accountStatus = 'pending-verification'
          data.assignedHostels = []
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'fullName', type: 'text', required: true, index: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'student',
      saveToJWT: true,
      options: ['student', 'staff', 'administrator'],
      access: { create: () => true, update: administrativeField },
    },
    {
      name: 'accountStatus',
      type: 'select',
      required: true,
      defaultValue: 'pending-verification',
      saveToJWT: true,
      options: ['pending-verification', 'active', 'disabled'],
      access: { create: () => true, update: administrativeField, read: activeAccountField },
    },
    { name: 'matricNumber', type: 'text', unique: true, index: true },
    { name: 'phone', type: 'text' },
    { name: 'faculty', type: 'text' },
    { name: 'department', type: 'text' },
    {
      name: 'academicLevel',
      type: 'select',
      options: ['100', '200', '300', '400', '500', '600', 'postgraduate', 'other'],
    },
    { name: 'gender', type: 'select', options: ['male', 'female', 'prefer-not-to-say'] },
    {
      name: 'assignedHostels',
      type: 'relationship',
      relationTo: 'hostels',
      hasMany: true,
      saveToJWT: true,
      access: { create: administrativeField, update: administrativeField },
    },
  ],
  timestamps: true,
}
