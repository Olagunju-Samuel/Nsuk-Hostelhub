import type { CollectionConfig } from 'payload'
import { activeAppUser, administrators, administrativeField, applicationsRead } from '@/access/appAccess'

export const AccommodationApplications: CollectionConfig = {
  slug: 'accommodation-applications',
  admin: { useAsTitle: 'reference', group: 'Accommodation' },
  access: {
    create: activeAppUser,
    read: applicationsRead,
    update: administrators,
    delete: () => false,
  },
  hooks: {
    beforeValidate: [
      ({ data, operation, req }) => {
        if (operation === 'create' && data && req.user?.collection === 'users') {
          const user = req.user as { id?: string; role?: string }
          if (!user.id || user.role !== 'student') throw new Error('Only students may submit accommodation applications.')
          data.student = user.id
          data.reference = `NSUK-ACC-${Date.now().toString(36).toUpperCase()}`
          data.status = 'pending'
          data.allocatedBed = null
          data.decisionNotes = null
        }
        return data
      },
    ],
    beforeChange: [
      async ({ data, operation, req }) => {
        const actor = req.user as { role?: string; collection?: string; id?: string } | null
        if (operation === 'create' && data && actor?.collection === 'users') {
          if (actor.role !== 'student' || !actor.id) throw new Error('Only students may submit accommodation applications.')
          data.student = actor.id
          data.status = 'pending'
          data.allocatedBed = null
          data.decisionNotes = null
          const hostel = await req.payload.findByID({ collection: 'hostels', id: data.hostel, overrideAccess: true, depth: 0 })
          if (!hostel.active) throw new Error('Applications can only be created for active hostels.')
          const student = await req.payload.findByID({ collection: 'users', id: actor.id, overrideAccess: true, depth: 0 })
          if ((hostel.category === 'boys' && student.gender !== 'male') || (hostel.category === 'girls' && student.gender !== 'female')) {
            throw new Error('The student does not meet the configured eligibility for this hostel category.')
          }
        } else if (operation === 'create' && data && actor?.collection !== 'admins') {
          throw new Error('Only students or Payload administrators may create applications.')
        } else if (operation === 'create' && data && actor?.collection === 'admins') {
          const hostel = await req.payload.findByID({ collection: 'hostels', id: data.hostel, overrideAccess: true, depth: 0 })
          if (!hostel.active) throw new Error('Applications can only be created for active hostels.')
        }
        if (operation === 'update' && data && actor?.collection !== 'admins' && actor?.role !== 'administrator') {
          throw new Error('Only administrators may review accommodation applications.')
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, operation, previousDoc, req }) => {
        if (operation === 'create' || previousDoc?.status !== doc.status) {
          const student = typeof doc.student === 'string' ? doc.student : doc.student.id
          await req.payload.create({
            collection: 'notifications',
            overrideAccess: true,
            req,
            data: {
              recipient: student,
              title: `Application ${doc.reference} updated`,
              message: operation === 'create' ? 'Your accommodation application was received.' : doc.decisionNotes || `Your application status is ${doc.status}.`,
              read: false,
            },
          })
        }
        await req.payload.create({
          collection: 'audit-logs',
          overrideAccess: true,
          req,
          data: {
            action: operation === 'create' ? 'application-submitted' : 'application-updated',
            entityType: 'accommodation-application',
            entityId: String(doc.id),
            actor: req.user ? { relationTo: req.user.collection, value: req.user.id } : undefined,
            summary: `${doc.reference} status is ${doc.status}${previousDoc ? ` (previously ${previousDoc.status})` : ''}.`,
          },
        })
        return doc
      },
    ],
  },
  fields: [
    { name: 'reference', type: 'text', required: true, unique: true, index: true, access: { create: () => true, update: () => false } },
    { name: 'student', type: 'relationship', relationTo: 'users', required: true, index: true, access: { create: () => true, update: () => false } },
    { name: 'hostel', type: 'relationship', relationTo: 'hostels', required: true, index: true, access: { update: () => false } },
    { name: 'academicSession', type: 'text', required: true, access: { update: () => false } },
    { name: 'reason', type: 'textarea', required: true, access: { update: () => false } },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: ['pending', 'under-review', 'approved', 'declined', 'allocated', 'cancelled'],
      access: { create: () => true, update: administrativeField },
    },
    { name: 'allocatedBed', type: 'relationship', relationTo: 'bed-spaces', access: { create: () => true, update: administrativeField } },
    { name: 'decisionNotes', type: 'textarea', access: { create: () => true, update: administrativeField } },
  ],
  timestamps: true,
}
