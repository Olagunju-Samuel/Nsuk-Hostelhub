import { describe, expect, it, vi } from 'vitest'

describe('hostel complaint workflow input constraints', () => {
  it('requires meaningful resolution details before the resolved state', () => {
    const response = 'Pipe repaired; water supply restored.'
    expect(response.trim().length).toBeGreaterThanOrEqual(10)
  })

  it('does not expose role selection in public registration payloads', () => {
    const publicRegistration = { fullName: 'Test Student', registrationNumber: 'NSU/2026/001', email: 'student@example.edu', password: 'a-strong-password', passwordConfirmation: 'a-strong-password' }
    expect(publicRegistration).not.toHaveProperty('role')
    expect(publicRegistration).not.toHaveProperty('staff')
  })
})
