import type { CollectionConfig } from 'payload'
import { administrators, ownRecord } from '@/access/appAccess'

const relationshipID = (value: unknown) =>
  typeof value === 'string' ? value : (value as { id?: string } | null)?.id

export const BedAllocations: CollectionConfig = {
  slug: 'bed-allocations',
  admin: { useAsTitle: 'allocationKey', group: 'Accommodation' },
  access: {
    create: administrators,
    read: ownRecord('student'),
    update: administrators,
    delete: administrators,
  },
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (!data) return data
        if (operation === 'create' || data.bedSpace || data.academicSession) {
          const bed = relationshipID(data.bedSpace)
          if (!bed || !data.academicSession) throw new Error('An allocation key requires a bed and academic session.')
          data.allocationKey = `${bed}:${data.academicSession}`
        }
        return data
      },
    ],
    beforeChange: [
      async ({ data, operation, req, originalDoc }) => {
        if (!data) return data
        const studentID = relationshipID(data.student) ?? (originalDoc ? relationshipID(originalDoc.student) : undefined)
        const applicationID = relationshipID(data.application) ?? (originalDoc ? relationshipID(originalDoc.application) : undefined)
        const session = data.academicSession ?? originalDoc?.academicSession
        const bedID = relationshipID(data.bedSpace) ?? (originalDoc ? relationshipID(originalDoc.bedSpace) : undefined)
        const status = data.status ?? originalDoc?.status ?? 'active'
        const actor = req.user as { role?: string; collection?: string } | null
        if (actor?.collection !== 'admins' && actor?.role !== 'administrator') throw new Error('Only administrators may manage bed allocations.')
        if (operation === 'create' || status === 'active') {
          if (!bedID || !studentID || !applicationID || !session) throw new Error('An active allocation must include a student, application, bed space, and academic session.')
          const [application, student] = await Promise.all([
            req.payload.findByID({ collection: 'accommodation-applications', id: applicationID, overrideAccess: true, depth: 0 }),
            req.payload.findByID({ collection: 'users', id: studentID, overrideAccess: true, depth: 0 }),
          ])
          if (relationshipID(application.student) !== studentID || application.status !== 'approved' || application.academicSession !== session) {
            throw new Error('The selected application must be approved for this student and academic session.')
          }
          const requestedHostel = relationshipID(application.hostel)
          const bed = await req.payload.findByID({ collection: 'bed-spaces', id: bedID, overrideAccess: true, depth: 0 })
          const bedHostel = relationshipID(bed.hostel)
          if (!bedHostel) throw new Error('The selected bed has no valid hostel assignment.')
          if (bedHostel !== requestedHostel) throw new Error('The bed must belong to the hostel on the approved application.')
          const currentHostel = await req.payload.findByID({ collection: 'hostels', id: bedHostel, overrideAccess: true, depth: 0 })
          if ((currentHostel.category === 'boys' && student.gender !== 'male') || (currentHostel.category === 'girls' && student.gender !== 'female')) {
            throw new Error('The selected hostel category does not match the student eligibility record.')
          }
          const currentAllocationID = originalDoc ? String(originalDoc.id) : undefined
          const conflicts = await req.payload.find({
            collection: 'bed-allocations',
            overrideAccess: true,
            depth: 0,
            limit: 1,
            where: {
              and: [
                { bedSpace: { equals: bedID } },
                { academicSession: { equals: session } },
                { status: { equals: 'active' } },
                ...(currentAllocationID ? [{ id: { not_equals: currentAllocationID } as never }] : []),
              ],
            },
          })
          if (conflicts.docs.length || (bed.status !== 'available' && (!originalDoc || relationshipID(originalDoc.bedSpace) !== bedID))) {
            throw new Error('This bed space is no longer available for the selected academic session.')
          }
        }
        if (status !== 'active') data.checkedOutAt = data.checkedOutAt ?? new Date().toISOString()
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const bed = relationshipID(doc.bedSpace)
        const application = relationshipID(doc.application)
        const previousBed = previousDoc ? relationshipID(previousDoc.bedSpace) : undefined
        if (previousBed && previousBed !== bed) {
          await req.payload.update({ collection: 'bed-spaces', id: previousBed, overrideAccess: true, req, data: { status: 'available' } })
        }
        if (bed) {
          const currentBed = await req.payload.findByID({ collection: 'bed-spaces', id: bed, overrideAccess: true, depth: 0 })
          await req.payload.update({
            collection: 'bed-spaces',
            id: bed,
            overrideAccess: true,
            req,
            data: { status: doc.status === 'active' ? 'occupied' : currentBed.status === 'occupied' ? 'available' : currentBed.status },
          })
        }
        if (application) {
          await req.payload.update({
            collection: 'accommodation-applications',
            id: application,
            overrideAccess: true,
            req,
            data: {
              status: doc.status === 'active' ? 'allocated' : 'approved',
              allocatedBed: doc.status === 'active' ? bed : null,
            },
          })
        }
        if (operation === 'create' || (operation === 'update' && previousDoc?.status !== doc.status)) {
          const student = relationshipID(doc.student)
          if (student) {
            await req.payload.create({
              collection: 'notifications',
              overrideAccess: true,
              req,
              data: {
                recipient: student,
                title: 'Accommodation allocation updated',
                message: doc.status === 'active' ? `A bed has been allocated for ${doc.academicSession}.` : `Your allocation for ${doc.academicSession} is ${doc.status}.`,
                read: false,
              },
            })
          }
        }
        await req.payload.create({
          collection: 'audit-logs',
          overrideAccess: true,
          req,
          data: {
            action: 'bed-allocation-saved',
            entityType: 'bed-allocation',
            entityId: String(doc.id),
            actor: req.user ? { relationTo: req.user.collection, value: req.user.id } : undefined,
            summary: `Allocation ${doc.allocationKey} is ${doc.status}.`,
          },
        })
        return doc
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        const bed = relationshipID(doc.bedSpace)
        const application = relationshipID(doc.application)
        if (bed) {
          await req.payload.update({
            collection: 'bed-spaces',
            id: bed,
            overrideAccess: true,
            req,
            data: { status: 'available' },
          })
        }
        if (application) {
          await req.payload.update({
            collection: 'accommodation-applications',
            id: application,
            overrideAccess: true,
            req,
            data: { status: 'approved', allocatedBed: null },
          })
        }
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'allocationKey',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Generated from bed space and academic session to prevent duplicate allocation.' },
    },
    { name: 'student', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'application', type: 'relationship', relationTo: 'accommodation-applications', required: true, unique: true },
    { name: 'bedSpace', type: 'relationship', relationTo: 'bed-spaces', required: true, index: true },
    { name: 'academicSession', type: 'text', required: true, index: true },
    { name: 'status', type: 'select', required: true, defaultValue: 'active', options: ['active', 'checked-out', 'cancelled'], index: true },
    { name: 'allocatedAt', type: 'date', required: true, defaultValue: () => new Date().toISOString() },
    { name: 'checkedOutAt', type: 'date' },
  ],
  timestamps: true,
}
