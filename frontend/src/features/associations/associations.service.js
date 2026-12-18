import { getCollection, getRecord, transact, MockDataError } from '../../mocks/mockDatabase.js'
import {
  assertEmailAvailable,
  assertOnlyFields,
  assertText,
  requireDirector,
  requireRecord,
} from '../../mocks/serviceUtils.js'
import { USER_ROLES } from '../../constants/roles.js'
import { REACTION_TYPES } from '../../mocks/seedData.js'

export async function getAll(filters = {}) {
  const records = await getCollection('associations')
  return records.filter((association) => (
    filters.isActive === undefined || association.isActive === filters.isActive
  ))
}

export async function getById(id) {
  return getRecord('associations', id)
}

export async function create(data, directorId) {
  assertOnlyFields(data, ['name', 'email', 'password', 'confirmPassword', 'description'], 'Association creation')
  assertText(data?.name, 'Association name', { maxLength: 160 })
  if (typeof data.description !== 'undefined' && typeof data.description !== 'string') {
    throw new MockDataError('VALIDATION_ERROR', 'Association description must be text.')
  }
  if (typeof data.password !== 'string' || !data.password) {
    throw new MockDataError('VALIDATION_ERROR', 'Password is required.')
  }
  if (typeof data.confirmPassword !== 'string' || !data.confirmPassword) {
    throw new MockDataError('VALIDATION_ERROR', 'Password confirmation is required.')
  }
  if (data.password !== data.confirmPassword) {
    throw new MockDataError('VALIDATION_ERROR', 'Password and confirmation must match.')
  }
  if (data.password.length < 8 || !/[A-Za-z]/.test(data.password) || !/\d/.test(data.password)) {
    throw new MockDataError('VALIDATION_ERROR', 'Password must contain at least 8 characters, including a letter and a number.')
  }
  return transact((database, createId) => {
    requireDirector(database, directorId)
    assertEmailAvailable(database, data.email)
    const associationId = createId('associations')
    const userId = createId('users')
    const name = data.name.trim()
    const user = {
      id: userId,
      name,
      email: data.email.trim(),
      password: data.password,
      role: USER_ROLES.ASSOCIATION,
      associationId,
      isActive: true,
      mustChangePassword: true,
      avatarUrl: null,
    }
    const existingLink = database.users.find((item) => item.associationId === associationId)
    if (existingLink) throw new MockDataError('CONFLICT', 'The association account could not be created uniquely.')
    const association = {
      id: associationId,
      userId,
      accountUserId: userId,
      name,
      description: data.description?.trim() || '',
      institution: '',
      avatarUrl: null,
      isActive: true,
    }
    database.users.push(user)
    database.associations.push(association)
    return association
  })
}

export async function update(id, data, directorId) {
  assertOnlyFields(data, ['name', 'description'], 'Association update')
  if (Object.hasOwn(data, 'name')) assertText(data.name, 'Association name', { maxLength: 160 })
  for (const field of ['description']) {
    if (Object.hasOwn(data, field) && typeof data[field] !== 'string') {
      throw new MockDataError('VALIDATION_ERROR', `Association ${field} must be text.`)
    }
  }
  return transact((database) => {
    requireDirector(database, directorId)
    const association = requireRecord(database, 'associations', id)
    for (const field of ['name', 'description']) {
      if (Object.hasOwn(data, field)) {
        association[field] = typeof data[field] === 'string' && field !== 'avatarUrl'
          ? data[field].trim()
          : data[field]
      }
    }
    if (association.accountUserId && Object.hasOwn(data, 'name')) {
      const account = requireRecord(database, 'users', association.accountUserId)
      account.name = association.name
    }
    return association
  })
}

export async function resetPassword(id, newPassword, confirmPassword, directorId) {
  if (typeof newPassword !== 'string' || !newPassword) {
    throw new MockDataError('VALIDATION_ERROR', 'New password is required.')
  }
  if (newPassword !== confirmPassword) {
    throw new MockDataError('VALIDATION_ERROR', 'New password and confirmation must match.')
  }
  if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
    throw new MockDataError('VALIDATION_ERROR', 'Password must contain at least 8 characters, including a letter and a number.')
  }
  return transact((database) => {
    requireDirector(database, directorId)
    const association = requireRecord(database, 'associations', id)
    const userId = association.userId || association.accountUserId
    if (!userId) throw new MockDataError('NOT_FOUND', 'This association has no linked account.')
    const account = requireRecord(database, 'users', userId)
    if (account.role !== USER_ROLES.ASSOCIATION || account.associationId !== association.id) {
      throw new MockDataError('INVALID_DATABASE', 'The selected association account link is invalid.')
    }
    account.password = newPassword
    account.mustChangePassword = true
    return { association, account }
  })
}

export async function setActive(id, isActive, directorId) {
  if (typeof isActive !== 'boolean') {
    throw new MockDataError('VALIDATION_ERROR', 'Association active status must be true or false.')
  }
  return transact((database) => {
    requireDirector(database, directorId)
    const association = requireRecord(database, 'associations', id)
    const userId = association.userId || association.accountUserId
    association.isActive = isActive
    if (userId) {
      const account = requireRecord(database, 'users', userId)
      account.isActive = isActive
    }
    return association
  })
}

export async function deleteAssociation(id, directorId) {
  return transact((database) => {
    requireDirector(database, directorId)
    const association = requireRecord(database, 'associations', id)
    const accountId = association.userId || association.accountUserId

    const ownedPostIds = new Set(database.posts
      .filter((post) => post.associationId === id || post.authorId === accountId)
      .map((post) => post.id))
    const ownedEventIds = new Set(database.events
      .filter((event) => event.ownerType === USER_ROLES.ASSOCIATION && event.ownerId === id)
      .map((event) => event.id))

    database.posts = database.posts.filter((post) => !ownedPostIds.has(post.id))
    database.comments = database.comments.filter((comment) => (
      !ownedPostIds.has(comment.postId) &&
      comment.authorId !== accountId
    ))
    for (const reaction of database.reactions) {
      if (reaction.userId !== accountId || ownedPostIds.has(reaction.postId)) continue
      const post = database.posts.find((item) => item.id === reaction.postId)
      const countField = reaction.type === REACTION_TYPES.LIKE ? 'likeCount' : 'dislikeCount'
      post[countField] = Math.max(0, (post[countField] || 0) - 1)
    }
    database.reactions = database.reactions.filter((reaction) => (
      !ownedPostIds.has(reaction.postId) &&
      reaction.userId !== accountId
    ))
    database.registrations = database.registrations.filter((registration) => (
      !ownedEventIds.has(registration.eventId) &&
      registration.userId !== accountId
    ))
    for (const event of database.events) {
      if (ownedEventIds.has(event.id)) continue
      const registrations = database.registrations.filter((registration) => registration.eventId === event.id)
      event.participantCount = registrations.length
      event.participantAvatarIds = [...new Set(registrations.map((registration) => registration.userId))]
    }
    database.events = database.events.filter((event) => !ownedEventIds.has(event.id))

    for (const notification of database.notifications) {
      if (notification.creatorId === accountId) notification.creatorId = null
      if (notification.associationId === id) notification.associationId = null
      if (
        (notification.itemType === 'POST' && ownedPostIds.has(notification.itemId)) ||
        (notification.itemType === 'EVENT' && ownedEventIds.has(notification.itemId))
      ) {
        notification.href = null
      }
    }
    database.notifications = database.notifications.filter((notification) => notification.recipientId !== accountId)

    if (accountId) {
      database.users = database.users.filter((user) => user.id !== accountId)
    }
    database.associations = database.associations.filter((item) => item.id !== id)
    return association
  })
}
