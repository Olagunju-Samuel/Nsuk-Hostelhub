import type { Access, FieldAccess, Where } from 'payload'

type AppUser = {
  id: string
  collection?: string
  role?: 'student' | 'staff' | 'administrator'
  accountStatus?: 'pending-verification' | 'active' | 'disabled'
  assignedHostels?: Array<string | { id: string }>
}

const appUser = (user: unknown) => user as AppUser | null

export const appAuthenticated: Access = ({ req }) => appUser(req.user)?.collection === 'users'

const activeUser = (user: AppUser | null) =>
  user?.collection === 'admins' || (user?.collection === 'users' && user.accountStatus === 'active')

export const activeAppUser: Access = ({ req }) => {
  const user = appUser(req.user)
  return Boolean(activeUser(user))
}

export const administrators: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!activeUser(user)) return false
  if (user?.collection === 'admins') return true
  return user?.collection === 'users' && user.role === 'administrator'
}

export const staffOrAdministrators: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!activeUser(user)) return false
  if (user?.collection === 'admins') return true
  return user?.collection === 'users' && (user.role === 'staff' || user.role === 'administrator')
}

export const administrativeField: FieldAccess = ({ req }) => {
  const user = appUser(req.user)
  return Boolean(activeUser(user) && (user?.collection === 'admins' || (user?.collection === 'users' && user.role === 'administrator')))
}

export const staffField: FieldAccess = ({ req }) => {
  const user = appUser(req.user)
  return Boolean(activeUser(user) && (user?.collection === 'admins' || (user?.collection === 'users' && (user.role === 'staff' || user.role === 'administrator'))))
}

export const administratorField: FieldAccess = ({ req }) => {
  const user = appUser(req.user)
  return Boolean(activeUser(user) && (user?.collection === 'admins' || (user?.collection === 'users' && user.role === 'administrator')))
}

export const ownRecord =
  (ownerField: string): Access =>
  ({ req }) => {
    const user = appUser(req.user)
    if (!activeUser(user)) return false
    if (user?.collection === 'admins') return true
    if (!user || user.collection !== 'users') return false
    if (user.role === 'administrator') return true
    return { [ownerField]: { equals: user.id } }
  }

export const complaintsRead: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!activeUser(user)) return false
  if (user?.collection === 'admins') return true
  if (!user || user.collection !== 'users') return false
  if (user.role === 'administrator') return true
  if (user.role === 'student') return { student: { equals: user.id } } as Where
  const hostels = (user.assignedHostels ?? []).map((item) =>
    typeof item === 'string' ? item : item.id,
  )
  return { hostel: { in: hostels.length ? hostels : ['__none__'] } } as Where
}

export const complaintsUpdate: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!activeUser(user)) return false
  if (user?.collection === 'admins' || (user?.collection === 'users' && user.role === 'administrator')) return true
  if (!user || user.collection !== 'users' || user.role !== 'staff') return false
  const hostels = (user.assignedHostels ?? []).map((item) =>
    typeof item === 'string' ? item : item.id,
  )
  return { hostel: { in: hostels.length ? hostels : ['__none__'] } } as Where
}

export const applicationsRead: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!activeUser(user)) return false
  if (user?.collection === 'admins' || (user?.collection === 'users' && user.role === 'administrator')) return true
  if (!user || user.collection !== 'users') return false
  if (user.role === 'student') return { student: { equals: user.id } } as Where
  const hostels = (user.assignedHostels ?? []).map((item) =>
    typeof item === 'string' ? item : item.id,
  )
  return { hostel: { in: hostels.length ? hostels : ['__none__'] } } as Where
}

export const applicationsUpdate: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!activeUser(user)) return false
  if (user?.collection === 'admins' || (user?.collection === 'users' && user.role === 'administrator')) return true
  if (!user || user.collection !== 'users' || user.role !== 'staff') return false
  const hostels = (user.assignedHostels ?? []).map((item) =>
    typeof item === 'string' ? item : item.id,
  )
  return { hostel: { in: hostels.length ? hostels : ['__none__'] } } as Where
}
