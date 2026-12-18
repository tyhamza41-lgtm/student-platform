import { MockDataError } from '../../mocks/mockDatabase.js'
import * as usersService from '../users/users.service.js'
import { USER_ROLES } from '../../constants/roles.js'
import { getCollection, transact } from '../../mocks/mockDatabase.js'
import { requireRecord } from '../../mocks/serviceUtils.js'

export const MOCK_AUTH_SESSION_KEY = 'student-platform.mock-auth-session.v1'

function getStorage() {
  try {
    if (!globalThis.localStorage) {
      throw new MockDataError('STORAGE_UNAVAILABLE', 'Mock authentication requires localStorage.')
    }
    return globalThis.localStorage
  } catch (error) {
    if (error instanceof MockDataError) throw error
    throw new MockDataError('STORAGE_UNAVAILABLE', 'Could not access the mock authentication session.')
  }
}

export function persistMockSession(userId) {
  if (typeof userId !== 'string' || !userId.trim()) {
    throw new MockDataError('VALIDATION_ERROR', 'A valid mock account is required to sign in.')
  }

  try {
    getStorage().setItem(MOCK_AUTH_SESSION_KEY, userId)
  } catch (error) {
    if (error instanceof MockDataError) throw error
    throw new MockDataError('STORAGE_WRITE_FAILED', 'Could not save the mock authentication session.')
  }
}

export function clearMockSession() {
  try {
    getStorage().removeItem(MOCK_AUTH_SESSION_KEY)
  } catch (error) {
    if (error instanceof MockDataError) throw error
    throw new MockDataError('STORAGE_WRITE_FAILED', 'Could not clear the mock authentication session.')
  }
}

export function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8) {
    throw new MockDataError('VALIDATION_ERROR', 'Password must contain at least 8 characters.')
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    throw new MockDataError('VALIDATION_ERROR', 'Password must contain at least one letter and one number.')
  }
  return password
}

export async function authenticate(email, password) {
  if (typeof email !== 'string' || !email.trim()) {
    throw new MockDataError('VALIDATION_ERROR', 'Email is required.')
  }
  if (typeof password !== 'string' || !password) {
    throw new MockDataError('VALIDATION_ERROR', 'Password is required.')
  }
  const users = await getCollection('users')
  const normalizedEmail = email.trim().toLowerCase()
  const user = users.find((item) => item.email.toLowerCase() === normalizedEmail)
  if (!user) throw new MockDataError('INVALID_CREDENTIALS', 'Invalid email or password.')
  if (user.isActive === false) throw new MockDataError('INACTIVE_ACCOUNT', 'This account has been deactivated.')
  if (typeof user.password !== 'string' || user.password !== password) {
    throw new MockDataError('INVALID_CREDENTIALS', 'Invalid email or password.')
  }
  return user
}

export async function registerStudent(data) {
  assertRegisterData(data)
  return transact((database, createId) => {
    const email = data.email.trim()
    if (database.users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
      throw new MockDataError('CONFLICT', `Email "${email}" is already in use.`)
    }
    validatePassword(data.password)
    if (data.password !== data.confirmPassword) {
      throw new MockDataError('VALIDATION_ERROR', 'Password and confirmation must match.')
    }
    let studentClass = null
    if (Object.hasOwn(data, 'classId') && data.classId) {
      studentClass = requireRecord(database, 'classes', data.classId)
    }
    const user = {
      id: createId('users'),
      name: data.name.trim(),
      email,
      password: data.password,
      role: USER_ROLES.STUDENT,
      isActive: true,
      mustChangePassword: false,
      avatarUrl: null,
    }
    if (data.classId) user.classId = data.classId
    database.users.push(user)
    if (studentClass && !studentClass.studentIds.includes(user.id)) {
      studentClass.studentIds.push(user.id)
    }
    return user
  })
}

function assertRegisterData(data) {
  if (!data || typeof data !== 'object') {
    throw new MockDataError('VALIDATION_ERROR', 'Registration data is required.')
  }
  const unsupportedFields = Object.keys(data).filter((field) =>
    !['name', 'email', 'password', 'confirmPassword', 'classId'].includes(field),
  )
  if (unsupportedFields.length) {
    throw new MockDataError(
      'VALIDATION_ERROR',
      `Student registration does not accept these fields: ${unsupportedFields.join(', ')}.`,
    )
  }
  if (typeof data.name !== 'string' || !data.name.trim()) {
    throw new MockDataError('VALIDATION_ERROR', 'Full name is required.')
  }
  if (typeof data.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    throw new MockDataError('VALIDATION_ERROR', 'A valid email address is required.')
  }
  if (typeof data.password !== 'string' || !data.password) {
    throw new MockDataError('VALIDATION_ERROR', 'Password is required.')
  }
  if (typeof data.confirmPassword !== 'string' || !data.confirmPassword) {
    throw new MockDataError('VALIDATION_ERROR', 'Password confirmation is required.')
  }
  if (typeof data.classId !== 'string' || !data.classId.trim()) {
    throw new MockDataError('VALIDATION_ERROR', 'Class / Group selection is required.')
  }
  if (typeof data.classId !== 'string') {
    throw new MockDataError('VALIDATION_ERROR', 'Class ID must be text.')
  }
}

export async function changePassword(userId, currentPassword, newPassword, confirmPassword) {
  if (typeof newPassword !== 'string' || !newPassword) {
    throw new MockDataError('VALIDATION_ERROR', 'New password is required.')
  }
  validatePassword(newPassword)
  if (newPassword !== confirmPassword) {
    throw new MockDataError('VALIDATION_ERROR', 'New password and confirmation must match.')
  }
  return transact((database) => {
    const user = database.users.find((item) => item.id === userId)
    if (!user) throw new MockDataError('NOT_FOUND', 'The authenticated account was not found.')
    if (user.isActive === false) throw new MockDataError('INACTIVE_ACCOUNT', 'This account has been deactivated.')
    if (user.password !== currentPassword) {
      throw new MockDataError('VALIDATION_ERROR', 'Current password is incorrect.')
    }
    if (newPassword === currentPassword) {
      throw new MockDataError('VALIDATION_ERROR', 'New password must be different from the current password.')
    }
    user.password = newPassword
    user.mustChangePassword = false
    return user
  })
}

export async function restoreMockSession() {
  const userId = getStorage().getItem(MOCK_AUTH_SESSION_KEY)
  if (!userId) return null

  const user = await usersService.getById(userId)
  if (!user || user.isActive === false) {
    clearMockSession()
    return null
  }

  return user
}
