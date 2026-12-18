import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Buffer } from 'node:buffer'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { AuthProvider } from '../../context/AuthContext'
import { AuthSession } from '../../../tests/auth-test-utils'
import { users as authUsers } from '../../../tests/auth-fixtures'
import { VALID_IMAGE_FIXTURES as SHARED_IMAGE_FIXTURES } from '../../../tests/image-fixtures'
import { resetMockDatabase, transact } from '../../mocks/mockDatabase'
import * as eventsService from './events.service'
import * as profilesService from '../profiles/profiles.service'
import EventsListPage from './pages/EventsListPage'
import EventDetailsPage from './pages/EventDetailsPage'
import EventFormPage from './pages/EventFormPage'
import AssociationEventsPage from './pages/AssociationEventsPage'
import StudentDashboard from '../students/pages/StudentDashboard'
import PublicProfilePage from '../profiles/pages/PublicProfilePage'

function futureIso(daysAhead = 3) {
  return new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString()
}

beforeEach(async () => {
  localStorage.clear()
  await resetMockDatabase()
  await transact((database) => {
    const eventOne = database.events.find((event) => event.id === 'event-1')
    const eventTwo = database.events.find((event) => event.id === 'event-2')
    if (eventOne) eventOne.date = futureIso(2)
    if (eventTwo) eventTwo.date = futureIso(5)
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function renderEventsRoute(path, user = authUsers.student, { postsData = [] } = {}) {
  const router = createMemoryRouter([
    { path: '/events', element: <EventsListPage /> },
    { path: '/events/:eventId', element: <EventDetailsPage /> },
    { path: '/association/events', element: <AssociationEventsPage /> },
    { path: '/association/events/create', element: <EventFormPage /> },
    { path: '/association/events/:eventId/edit', element: <EventFormPage /> },
    { path: '/users/:userId', element: <PublicProfilePage /> },
    { path: '/feed', element: <StudentDashboard postsData={postsData} /> },
  ], { initialEntries: [path] })

  const view = render(
    <AuthProvider>
      <AuthSession user={user}>
        <RouterProvider router={router} />
      </AuthSession>
    </AuthProvider>,
  )

  await userEvent.setup().click(
    screen.getByRole('button', { name: 'Initialize authenticated fixture' }),
  )
  return { ...view, router }
}

function futureDateTime(days = 3) {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

const webpBase64 = [
  'UklGRhoCAABXRUJQVlA4WAoAAAAgAAAAAAAAAAAASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAG8AbABlACAASQBuAGMALgAgADIAMAAxADZWUDggLAAAAPABAJ0BKgEAAQABQCYloAJ0ugH4AARMAAD+771X/jduMN+C7/fegN4GAAAA',
].join('')

const VALID_IMAGE_FIXTURES = {
  png: {
    type: 'image/png',
    bytes: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4AWIyTpv5HwAAAP//hOF9CQAAAAZJREFUAwAEPgI0BHeilAAAAABJRU5ErkJggg==', 'base64'),
  },
  jpeg: {
    type: 'image/jpeg',
    bytes: SHARED_IMAGE_FIXTURES.jpeg.bytes,
  },
  webp: {
    type: 'image/webp',
    bytes: Buffer.from(webpBase64, 'base64'),
  },
}

for (const fixture of Object.values(VALID_IMAGE_FIXTURES)) {
  fixture.dataUrl = `data:${fixture.type};base64,${Buffer.from(fixture.bytes).toString('base64')}`
}

function createImageFile(format, name = `fixture.${format === 'jpeg' ? 'jpg' : format}`) {
  const { type, bytes } = VALID_IMAGE_FIXTURES[format]
  return new File([bytes], name, { type })
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

function mockImageDecoder() {
  const validDataUrls = new Set(Object.values(VALID_IMAGE_FIXTURES).map(({ dataUrl }) => dataUrl))
  const close = vi.fn()
  const decoder = vi.fn(async (file) => {
    if (!validDataUrls.has(await readFileAsDataUrl(file))) {
      throw new Error('The image could not be decoded.')
    }
    return { width: 1, height: 1, close }
  })
  vi.stubGlobal('createImageBitmap', decoder)
  return { decoder, close }
}

describe('Events experience', () => {
  it('shows the current Association name on event cards and details', async () => {
    await profilesService.update('association-2', { name: 'Green Innovation Society' }, 'association-2')
    const list = await renderEventsRoute('/events')

    const eventCard = (await screen.findByRole('heading', { name: 'Hackathon Green Campus' })).closest('article')
    expect(within(eventCard).getByText('Green Innovation Society')).toBeInTheDocument()
    list.unmount()
    list.router.dispose()

    await renderEventsRoute('/events/event-2')
    expect(await screen.findByText('Green Innovation Society')).toBeInTheDocument()
  })

  it('opens a participant public profile from their photo in Association event management', async () => {
    const user = userEvent.setup()
    const event = await eventsService.create({
      title: 'Association profile link event',
      description: 'A profile link test.',
      date: futureDateTime(),
      location: 'Main Hall',
    }, authUsers.association.id)
    await eventsService.register(event.id, authUsers.student.id, { phone: '+212 600 000 000' })
    const { router } = await renderEventsRoute('/association/events', authUsers.association)

    await user.click(await screen.findByRole('button', { name: 'View participants' }))
    const dialog = await screen.findByRole('dialog', { name: `Participants — ${event.title}` })
    await user.click(within(dialog).getByRole('link', { name: "View Sam Student's profile" }))

    expect(await screen.findByRole('heading', { name: 'Sam Student' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/users/student-1')
  })

  it.each([
    ['student', authUsers.student],
    ['representative', authUsers.representative],
    ['association', authUsers.association],
    ['director', authUsers.director],
  ])('allows an authenticated %s to browse events', async (_role, user) => {
    await renderEventsRoute('/events', user)

    expect(await screen.findByRole('heading', { name: 'Events' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Conférence IA responsable' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Hackathon Green Campus' })).toBeInTheDocument()
    if (user.role === 'ASSOCIATION') {
      expect(screen.getByRole('link', { name: 'Create event' }))
        .toHaveClass('bg-indigo-600', '!text-white')
    } else {
      expect(screen.queryByRole('link', { name: 'Create event' })).not.toBeInTheDocument()
    }
  })

  it('lists published upcoming and past events with links to their details', async () => {
    await transact((database) => {
      database.events[0].date = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    })
    await renderEventsRoute('/events')

    expect(await screen.findByRole('heading', { name: 'Events' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Past events' })).toBeInTheDocument()
    const pastCard = screen.getByRole('heading', { name: 'Conférence IA responsable' }).closest('article')
    expect(within(pastCard).getByText('Past event')).toBeInTheDocument()
    expect(within(pastCard).getByRole('link', { name: 'Event details' })).toHaveAttribute('href', '/events/event-1')
    expect(screen.getByRole('heading', { name: 'Hackathon Green Campus' })).toBeInTheDocument()
  })

  it.each([
    ['student', authUsers.student, true],
    ['representative student', authUsers.representative, true],
    ['association', authUsers.association, false],
    ['Director', authUsers.director, false],
  ])('keeps event registration controls consistent for %s across list, details, and Dashboard', async (_role, user, canRegister) => {
    const list = await renderEventsRoute('/events', user)
    const listCard = (await screen.findByRole('heading', { name: 'Conférence IA responsable' })).closest('article')
    if (canRegister) {
      expect(within(listCard).getByRole('button', { name: 'Register' })).toBeInTheDocument()
    } else {
      expect(within(listCard).queryByRole('button', { name: 'Register' })).not.toBeInTheDocument()
    }
    list.unmount()

    const details = await renderEventsRoute('/events/event-1', user)
    if (canRegister) {
      expect(await screen.findByRole('button', { name: 'Register for this event' })).toBeInTheDocument()
    } else {
      await screen.findByRole('heading', { name: 'Conférence IA responsable' })
      expect(screen.queryByRole('button', { name: 'Register for this event' })).not.toBeInTheDocument()
    }
    details.unmount()

    await renderEventsRoute('/feed', user)
    const dashboardCard = (await screen.findByRole('heading', { name: 'Conférence IA responsable' })).closest('article')
    if (canRegister) {
      expect(within(dashboardCard).getByRole('button', { name: 'Participate' })).toBeInTheDocument()
    } else {
      expect(within(dashboardCard).queryByRole('button', { name: 'Participate' })).not.toBeInTheDocument()
    }
  })

  it('shows an empty state and a recoverable error when events cannot be loaded', async () => {
    await transact((database) => {
      database.events = []
      database.registrations = []
    })
    const emptyView = await renderEventsRoute('/events')
    expect(await screen.findByText('No events yet')).toBeInTheDocument()
    emptyView.unmount()

    localStorage.setItem('student-platform.mock-database.v1', '{invalid')
    await renderEventsRoute('/events')
    expect(await screen.findByRole('alert')).toHaveTextContent(/Stored mock data is not valid JSON/)
  })

  it('registers and cancels participation from event details while keeping counts synchronized', async () => {
    const user = userEvent.setup()
    await renderEventsRoute('/events/event-1')

    expect(await screen.findByRole('heading', { name: 'Conférence IA responsable' })).toBeInTheDocument()
    expect(screen.getByText('1', { exact: true })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Register for this event' }))

    const registrationDialog = await screen.findByRole('dialog', { name: 'Register for Conférence IA responsable' })
    await user.type(within(registrationDialog).getByRole('textbox', { name: 'Phone number' }), '+212 6 55 44 33 22')
    await user.type(within(registrationDialog).getByRole('textbox', { name: 'Message (optional)' }), 'I will arrive early.')
    await user.click(within(registrationDialog).getByRole('button', { name: 'Confirm registration' }))

    expect(await screen.findByText('The event now has 2 participants.')).toBeInTheDocument()
    expect(screen.getByText('2', { exact: true })).toBeInTheDocument()
    expect(await eventsService.getMyRegistrations(authUsers.student.id)).toEqual(
      expect.arrayContaining([expect.objectContaining({ eventId: 'event-1', phone: '+212 6 55 44 33 22' })]),
    )
    await user.click(within(registrationDialog).getByRole('button', { name: 'Done' }))

    await user.click(screen.getByRole('button', { name: 'Cancel participation' }))
    const cancelDialog = await screen.findByRole('dialog', { name: 'Cancel event registration?' })
    await user.click(within(cancelDialog).getByRole('button', { name: 'Cancel registration' }))
    await waitFor(() => expect(screen.getByText('1', { exact: true })).toBeInTheDocument())
    expect(await eventsService.getMyRegistrations(authUsers.student.id)).not.toEqual(
      expect.arrayContaining([expect.objectContaining({ eventId: 'event-1' })]),
    )
  })

  it('displays remaining places and prevents registration when an event reaches capacity', async () => {
    const event = await eventsService.create({
      title: 'Limited workshop',
      description: 'A workshop with two available places.',
      date: futureDateTime(),
      location: 'Lab 1',
      maxParticipants: 2,
    }, authUsers.association.id)
    await eventsService.register(event.id, 'student-2', { phone: '+212 600 000 002' })

    const list = await renderEventsRoute('/events')
    const card = (await screen.findByRole('heading', { name: event.title })).closest('article')
    expect(within(card).getByText('Places available: 1')).toBeInTheDocument()
    expect(within(card).getByRole('button', { name: 'Register' })).toBeInTheDocument()
    list.unmount()
    list.router.dispose()

    await eventsService.register(event.id, 'student-3', { phone: '+212 600 000 003' })
    const details = await renderEventsRoute(`/events/${event.id}`)
    expect(await screen.findByText('Places available: 0')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('This event is full.')
    expect(screen.queryByRole('button', { name: 'Register for this event' })).not.toBeInTheDocument()
    details.unmount()
    details.router.dispose()
    await expect(eventsService.register(event.id, authUsers.student.id, {
      phone: '+212 600 000 001',
    })).rejects.toMatchObject({ code: 'CONFLICT' })
  })

  it('shows each persisted registration with its own submitted details to the owning Association', async () => {
    const user = userEvent.setup()
    const event = await eventsService.create({
      title: 'Registration details test event',
      description: 'Verifies private registration details remain tied to each participant.',
      date: futureDateTime(),
      location: 'Main Hall',
    }, authUsers.association.id)
    await eventsService.register(event.id, 'student-2', {
      phone: '+212 6 22 33 44 55',
      message: 'Please reserve a front seat.',
    })

    const studentView = await renderEventsRoute(`/events/${event.id}`)
    await user.click(await screen.findByRole('button', { name: 'Register for this event' }))
    const registrationDialog = await screen.findByRole('dialog', {
      name: `Register for ${event.title}`,
    })
    await user.type(
      within(registrationDialog).getByRole('textbox', { name: 'Phone number' }),
      '+212 6 66 77 88 99',
    )
    await user.type(
      within(registrationDialog).getByRole('textbox', { name: 'Message (optional)' }),
      'I can help with setup.',
    )
    await user.click(within(registrationDialog).getByRole('button', { name: 'Confirm registration' }))
    expect(await within(registrationDialog).findByText('You’re registered for Registration details test event.'))
      .toBeInTheDocument()
    expect(await eventsService.getMyRegistrations(authUsers.student.id)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          eventId: event.id,
          userId: authUsers.student.id,
          phone: '+212 6 66 77 88 99',
          message: 'I can help with setup.',
        }),
      ]),
    )
    studentView.unmount()

    const associationView = await renderEventsRoute('/association/events', authUsers.association)
    const eventCard = (await screen.findByRole('heading', { name: event.title })).closest('article')
    await user.click(within(eventCard).getByRole('button', { name: 'View participants' }))
    const participantsDialog = await screen.findByRole('dialog', {
      name: `Participants — ${event.title}`,
    })
    const samRegistration = within(participantsDialog)
      .getByRole('link', { name: 'Sam Student' })
      .closest('li')
    const hamzaRegistration = within(participantsDialog)
      .getByRole('link', { name: 'Hamza Tya' })
      .closest('li')

    expect(samRegistration).toHaveTextContent('+212 6 66 77 88 99')
    expect(samRegistration).toHaveTextContent('I can help with setup.')
    expect(hamzaRegistration).toHaveTextContent('+212 6 22 33 44 55')
    expect(hamzaRegistration).toHaveTextContent('Please reserve a front seat.')
    expect(await eventsService.getRegistrations(event.id, authUsers.association.id)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          userId: authUsers.student.id,
          phone: '+212 6 66 77 88 99',
          message: 'I can help with setup.',
          participant: expect.objectContaining({
            id: authUsers.student.id,
            name: 'Sam Student',
          }),
        }),
      ]),
    )
    associationView.unmount()
  })

  it('shows clear fallbacks for older registrations without submitted fields', async () => {
    await transact((database) => {
      const registration = database.registrations.find((item) => item.id === 'registration-2')
      delete registration.phone
      delete registration.message
    })
    const associationTwo = {
      ...authUsers.association,
      id: 'association-2',
      associationId: 'association-2',
      name: 'Club Innovation & Technologies',
    }
    const { unmount } = await renderEventsRoute('/association/events', associationTwo)
    const eventCard = (await screen.findByRole('heading', { name: 'Hackathon Green Campus' })).closest('article')
    await userEvent.setup().click(within(eventCard).getByRole('button', { name: 'View participants' }))

    const dialog = await screen.findByRole('dialog', {
      name: 'Participants — Hackathon Green Campus',
    })
    const registration = within(dialog).getByRole('link', { name: 'Sam Student' }).closest('li')
    expect(registration).toHaveTextContent('Not provided')
    expect(registration).toHaveTextContent('No message provided')
    unmount()
  })

  it('validates and creates an Association event with an optional image', async () => {
    const user = userEvent.setup()
    const { decoder, close } = mockImageDecoder()
    const { router } = await renderEventsRoute('/association/events/create', authUsers.association)

    await user.click(screen.getByRole('button', { name: 'Publish event' }))
    expect(await screen.findByText(/Complete the title, description, date and time, and location/)).toBeInTheDocument()

    await user.type(screen.getByRole('textbox', { name: 'Event title' }), 'Arts showcase')
    await user.type(screen.getByRole('textbox', { name: 'Description' }), 'An evening of student work.')
    await user.type(screen.getByRole('textbox', { name: 'Location' }), 'Main Hall')
    await user.type(screen.getByRole('spinbutton', { name: 'Maximum participants (optional)' }), '3')
    const dateInput = document.querySelector('input[name="date"]')
    const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000)
    pastDate.setMinutes(pastDate.getMinutes() - pastDate.getTimezoneOffset())
    fireEvent.change(dateInput, { target: { value: pastDate.toISOString().slice(0, 16) } })
    await user.click(screen.getByRole('button', { name: 'Publish event' }))
    expect(await screen.findByText('Choose a valid date and time in the future.')).toBeInTheDocument()
    fireEvent.change(dateInput, { target: { value: futureDateTime() } })

    const image = createImageFile('png', 'showcase.png')
    const uploadInput = document.querySelector('input[type="file"]')
    await user.upload(uploadInput, image)
    expect(await screen.findByAltText('Preview of the event')).toHaveAttribute('src', expect.stringContaining('data:image/png;base64'))
    expect(decoder).toHaveBeenCalledWith(expect.objectContaining({ type: image.type, size: image.size }))
    expect(close).toHaveBeenCalledOnce()
    expect(document.querySelector('input[type="file"]')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remove selected image' }))
    expect(screen.queryByAltText('Preview of the event')).not.toBeInTheDocument()
    expect(document.querySelector('input[type="file"]')).toBeInTheDocument()

    await user.upload(document.querySelector('input[type="file"]'), image)
    expect(await screen.findByAltText('Preview of the event')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Publish event' }))
    expect(await screen.findByRole('heading', { name: 'Arts showcase' })).toBeInTheDocument()
    expect(router.state.location.pathname).toMatch(/^\/events\/event-mock-/)
    const created = (await eventsService.getAll()).find((event) => event.title === 'Arts showcase')
    expect(created).toMatchObject({
      ownerType: 'ASSOCIATION',
      ownerId: 'association-1',
      location: 'Main Hall',
      maxParticipants: 3,
    })
    expect(created.imageUrl).toContain('data:image/png;base64')
  })

  it.each([
    ['PNG', 'png'],
    ['JPEG', 'jpeg'],
    ['WebP', 'webp'],
  ])('decodes valid %s content before showing its preview', async (_formatName, format) => {
    const user = userEvent.setup()
    const { decoder, close } = mockImageDecoder()
    await renderEventsRoute('/association/events/create', authUsers.association)

    const image = createImageFile(format)
    await user.upload(screen.getByLabelText('Event image (optional)'), image)

    expect(await screen.findByAltText('Preview of the event')).toHaveAttribute(
      'src',
      VALID_IMAGE_FIXTURES[format].dataUrl,
    )
    expect(decoder).toHaveBeenCalledWith(expect.objectContaining({ type: image.type, size: image.size }))
    expect(close).toHaveBeenCalledOnce()
  })

  it('releases the fallback object URL after the image has decoded', async () => {
    const user = userEvent.setup()
    const createObjectURL = vi.fn(() => 'blob:event-image-test')
    const revokeObjectURL = vi.fn()
    const NativeURL = URL
    class TestURL extends NativeURL {}
    TestURL.createObjectURL = createObjectURL
    TestURL.revokeObjectURL = revokeObjectURL
    class DecodingImage {
      naturalWidth = 1
      naturalHeight = 1

      set src(value) {
        this.source = value
        if (value) queueMicrotask(() => this.onload?.())
      }
    }

    vi.stubGlobal('createImageBitmap', undefined)
    vi.stubGlobal('URL', TestURL)
    vi.stubGlobal('Image', DecodingImage)
    await renderEventsRoute('/association/events/create', authUsers.association)

    await user.upload(screen.getByLabelText('Event image (optional)'), createImageFile('png'))

    expect(await screen.findByAltText('Preview of the event')).toBeInTheDocument()
    expect(createObjectURL).toHaveBeenCalledOnce()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:event-image-test')
  })

  it.each([
    ['malformed text', () => new File(['not a PNG'], 'malformed.png', { type: 'image/png' }), 0],
    ['truncated image data', () => new File([VALID_IMAGE_FIXTURES.png.bytes.slice(0, 20)], 'corrupt.png', { type: 'image/png' }), 1],
  ])('rejects %s named as PNG before preview or persistence', async (_caseName, createInvalidFile, decoderCalls) => {
    const user = userEvent.setup()
    const { decoder } = mockImageDecoder()
    await renderEventsRoute('/association/events/create', authUsers.association)

    await user.type(screen.getByRole('textbox', { name: 'Event title' }), 'No malformed image')
    await user.type(screen.getByRole('textbox', { name: 'Description' }), 'Invalid image content must not be stored.')
    await user.type(screen.getByRole('textbox', { name: 'Location' }), 'Main Hall')
    fireEvent.change(document.querySelector('input[name="date"]'), { target: { value: futureDateTime() } })

    const input = screen.getByLabelText('Event image (optional)')
    await user.upload(input, createInvalidFile())
    const error = await screen.findByRole('alert')

    expect(error).toHaveTextContent('The selected image could not be processed.')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input.getAttribute('aria-describedby').split(' ')).toContain(error.id)
    expect(input).toHaveFocus()
    expect(screen.queryByAltText('Preview of the event')).not.toBeInTheDocument()
    expect(decoder).toHaveBeenCalledTimes(decoderCalls)

    await user.click(screen.getByRole('button', { name: 'Publish event' }))
    await screen.findByRole('heading', { name: 'No malformed image' })
    const savedEvent = (await eventsService.getAll()).find((event) => event.title === 'No malformed image')
    expect(savedEvent.imageUrl).toBeNull()
  })

  it('preserves the saved image when an invalid replacement is rejected', async () => {
    const user = userEvent.setup()
    mockImageDecoder()
    const originalImage = VALID_IMAGE_FIXTURES.png.dataUrl
    const ownEvent = await eventsService.create({
      title: 'Invalid replacement test',
      description: 'The current image must remain if replacement validation fails.',
      date: futureDateTime(),
      location: 'Main Hall',
      imageUrl: originalImage,
    }, authUsers.association.id)
    await renderEventsRoute(`/association/events/${ownEvent.id}/edit`, authUsers.association)

    await screen.findByAltText('Preview of the event')
    await user.click(screen.getByRole('button', { name: 'Replace image' }))
    const input = screen.getByLabelText('Event image (optional)')
    await user.upload(input, new File(['not an image'], 'replacement.png', { type: 'image/png' }))
    await screen.findByRole('alert')
    expect(screen.queryByAltText('Preview of the event')).not.toBeInTheDocument()
    expect((await eventsService.getById(ownEvent.id)).imageUrl).toBe(originalImage)

    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByRole('heading', { name: 'Invalid replacement test' })
    expect((await eventsService.getById(ownEvent.id)).imageUrl).toBe(originalImage)
  })

  it('persists a valid replacement and later removes it', async () => {
    const user = userEvent.setup()
    mockImageDecoder()
    const ownEvent = await eventsService.create({
      title: 'Valid replacement test',
      description: 'A valid replacement should persist.',
      date: futureDateTime(),
      location: 'Main Hall',
      imageUrl: VALID_IMAGE_FIXTURES.png.dataUrl,
    }, authUsers.association.id)
    const { router } = await renderEventsRoute(`/association/events/${ownEvent.id}/edit`, authUsers.association)

    await screen.findByAltText('Preview of the event')
    await user.click(screen.getByRole('button', { name: 'Replace image' }))
    const replacement = createImageFile('webp', 'replacement.webp')
    await user.upload(screen.getByLabelText('Event image (optional)'), replacement)
    await screen.findByAltText('Preview of the event')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByRole('heading', { name: 'Valid replacement test' })
    expect((await eventsService.getById(ownEvent.id)).imageUrl).toBe(VALID_IMAGE_FIXTURES.webp.dataUrl)

    await router.navigate(`/association/events/${ownEvent.id}/edit`)
    await screen.findByAltText('Preview of the event')
    await user.click(screen.getByRole('button', { name: 'Remove selected image' }))
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByRole('heading', { name: 'Valid replacement test' })
    expect((await eventsService.getById(ownEvent.id)).imageUrl).toBeNull()
  })

  it('shows, replaces, and removes an existing Event image during editing', async () => {
    const user = userEvent.setup()
    mockImageDecoder()
    const ownEvent = await eventsService.create({
      title: 'Image edit test',
      description: 'Test existing image handling.',
      date: futureDateTime(4),
      location: 'Studio',
      imageUrl: VALID_IMAGE_FIXTURES.png.dataUrl,
    }, authUsers.association.id)

    await renderEventsRoute(`/association/events/${ownEvent.id}/edit`, authUsers.association)
    expect(await screen.findByAltText('Preview of the event')).toHaveAttribute('src', VALID_IMAGE_FIXTURES.png.dataUrl)
    expect(document.querySelector('input[type="file"]')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Replace image' }))
    const replacement = createImageFile('png', 'replacement.png')
    await user.upload(document.querySelector('input[type="file"]'), replacement)
    expect(await screen.findByAltText('Preview of the event')).toHaveAttribute('src', expect.stringContaining('data:image/png;base64'))

    await user.click(screen.getByRole('button', { name: 'Remove selected image' }))
    expect(screen.queryByAltText('Preview of the event')).not.toBeInTheDocument()
    expect(document.querySelector('input[type="file"]')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByRole('heading', { name: 'Image edit test' })).toBeInTheDocument()
    expect((await eventsService.getById(ownEvent.id)).imageUrl).toBeNull()
  })

  it('keeps the edit form after invalid capacity and allows correction', async () => {
    const user = userEvent.setup()
    const ownEvent = await eventsService.create({
      title: 'Capacity correction test',
      description: 'Keep these event details while correcting capacity.',
      date: futureDateTime(4),
      location: 'Lab 1',
      maxParticipants: 4,
    }, authUsers.association.id)
    await expect(eventsService.update(
      ownEvent.id,
      { maxParticipants: 0 },
      authUsers.association.id,
    )).rejects.toMatchObject({ code: 'VALIDATION_ERROR' })

    const { router } = await renderEventsRoute(`/association/events/${ownEvent.id}/edit`, authUsers.association)
    const title = await screen.findByRole('textbox', { name: 'Event title' })
    const description = screen.getByRole('textbox', { name: 'Description' })
    const capacity = screen.getByRole('spinbutton', { name: 'Maximum participants (optional)' })

    await user.clear(capacity)
    await user.type(capacity, '0')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    const capacityError = await screen.findByText('Maximum participants must be a positive whole number.')
    expect(screen.getAllByText(capacityError.textContent)).toHaveLength(1)
    expect(title).toHaveValue('Capacity correction test')
    expect(description).toHaveValue('Keep these event details while correcting capacity.')
    expect(capacity).toHaveValue(0)
    expect(capacity).toHaveAttribute('aria-invalid', 'true')
    expect(document.getElementById(capacity.getAttribute('aria-describedby'))).toHaveTextContent(capacityError.textContent)
    expect(capacity).toHaveFocus()
    expect(screen.queryByRole('heading', { name: 'Event unavailable' })).not.toBeInTheDocument()

    await user.clear(capacity)
    await user.type(capacity, '3')
    expect(capacity).not.toHaveAttribute('aria-invalid', 'true')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('heading', { name: 'Capacity correction test' })).toBeInTheDocument()
    expect((await eventsService.getById(ownEvent.id)).maxParticipants).toBe(3)
    expect(router.state.location.pathname).toBe(`/events/${ownEvent.id}`)
  })

  it('keeps the edit form after capacity is lowered below registrations and allows a valid retry', async () => {
    const user = userEvent.setup()
    const ownEvent = await eventsService.create({
      title: 'Registered capacity test',
      description: 'Existing registrations must be preserved.',
      date: futureDateTime(4),
      location: 'Lab 2',
      maxParticipants: 4,
    }, authUsers.association.id)
    await eventsService.register(ownEvent.id, authUsers.student.id, { phone: '+212 600 000 000' })
    await eventsService.register(ownEvent.id, 'student-2', { phone: '+212 600 000 001' })
    await expect(eventsService.update(
      ownEvent.id,
      { maxParticipants: 1 },
      authUsers.association.id,
    )).rejects.toMatchObject({ code: 'CONFLICT' })
    expect((await eventsService.getById(ownEvent.id)).maxParticipants).toBe(4)

    await renderEventsRoute(`/association/events/${ownEvent.id}/edit`, authUsers.association)
    const title = await screen.findByRole('textbox', { name: 'Event title' })
    const description = screen.getByRole('textbox', { name: 'Description' })
    const location = screen.getByRole('textbox', { name: 'Location' })
    const capacity = screen.getByRole('spinbutton', { name: 'Maximum participants (optional)' })

    await user.clear(capacity)
    await user.type(capacity, '1')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    const capacityError = await screen.findByText(
      'Maximum participants cannot be below the current registration count.',
    )
    expect(screen.getAllByText(capacityError.textContent)).toHaveLength(1)
    expect(title).toHaveValue('Registered capacity test')
    expect(description).toHaveValue('Existing registrations must be preserved.')
    expect(location).toHaveValue('Lab 2')
    expect(capacity).toHaveValue(1)
    expect(capacity).toHaveAttribute('aria-invalid', 'true')
    expect(document.getElementById(capacity.getAttribute('aria-describedby'))).toHaveTextContent(capacityError.textContent)
    expect(capacity).toHaveFocus()
    expect((await eventsService.getById(ownEvent.id)).maxParticipants).toBe(4)

    await user.clear(capacity)
    await user.type(capacity, '2')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('heading', { name: 'Registered capacity test' })).toBeInTheDocument()
    expect((await eventsService.getById(ownEvent.id)).maxParticipants).toBe(2)
  })

  it('keeps a genuine missing Event unavailable without showing the edit form', async () => {
    await renderEventsRoute('/association/events/missing-event/edit', authUsers.association)

    expect(await screen.findByRole('alert')).toHaveTextContent('This event could not be found.')
    expect(screen.getByRole('heading', { name: 'Event unavailable' })).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Event title' })).not.toBeInTheDocument()
  })

  it('prevents editing another Association’s event and allows its owner to edit and delete an unregistered event', async () => {
    const user = userEvent.setup()
    const unauthorized = await renderEventsRoute('/association/events/event-2/edit', authUsers.association)
    expect(await screen.findByRole('alert')).toHaveTextContent('You can only edit events published by your association.')
    expect(screen.queryByRole('textbox', { name: 'Event title' })).not.toBeInTheDocument()
    await expect(eventsService.update('event-2', { title: 'Unauthorized' }, authUsers.association.id))
      .rejects.toMatchObject({ code: 'FORBIDDEN' })
    await expect(eventsService.deleteEvent('event-2', authUsers.association.id))
      .rejects.toMatchObject({ code: 'FORBIDDEN' })
    unauthorized.unmount()

    const ownEvent = await eventsService.create({
      title: 'Arts showcase',
      description: 'An evening of student work.',
      date: futureDateTime(5),
      location: 'Main Hall',
    }, authUsers.association.id)
    await renderEventsRoute(`/association/events/${ownEvent.id}/edit`, authUsers.association)
    const title = await screen.findByRole('textbox', { name: 'Event title' })
    await user.clear(title)
    await user.type(title, 'Annual arts showcase')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByRole('heading', { name: 'Annual arts showcase' })).toBeInTheDocument()
    expect((await eventsService.getById(ownEvent.id)).title).toBe('Annual arts showcase')
  })

  it('requires confirmation before an Association deletes its unregistered event', async () => {
    const user = userEvent.setup()
    const ownEvent = await eventsService.create({
      title: 'One-time workshop',
      description: 'A practical workshop.',
      date: futureDateTime(),
      location: 'Lab 1',
    }, authUsers.association.id)
    await renderEventsRoute('/association/events', authUsers.association)

    const eventCard = (await screen.findByRole('heading', { name: 'One-time workshop' })).closest('article')
    await user.click(within(eventCard).getByRole('button', { name: 'Delete' }))
    const confirmation = await screen.findByRole('dialog', { name: 'Delete this event?' })
    expect(await eventsService.getById(ownEvent.id)).toBeTruthy()
    await user.click(within(confirmation).getByRole('button', { name: 'Delete event' }))

    await waitFor(() => expect(eventsService.getById(ownEvent.id)).resolves.toBeNull())
    expect(screen.queryByRole('heading', { name: 'One-time workshop' })).not.toBeInTheDocument()
  })

  it('lets the Director confirm deletion of another owner’s event from the feed', async () => {
    const user = userEvent.setup()
    await renderEventsRoute('/events', authUsers.director)

    const eventCard = (await screen.findByRole('heading', { name: 'Hackathon Green Campus' })).closest('article')
    await user.click(within(eventCard).getByRole('button', { name: 'Delete' }))
    const confirmation = await screen.findByRole('dialog', { name: 'Delete this event?' })
    expect(await eventsService.getById('event-2')).toBeTruthy()
    expect(confirmation).toHaveTextContent('removes its registrations and sends a notice')
    await user.click(within(confirmation).getByRole('button', { name: 'Delete event' }))

    await waitFor(async () => expect(await eventsService.getById('event-2')).toBeNull())
    expect(screen.queryByRole('heading', { name: 'Hackathon Green Campus' })).not.toBeInTheDocument()
    expect((await eventsService.getMyRegistrations('student-1')).some(({ eventId }) => eventId === 'event-2'))
      .toBe(false)
  })

  it('keeps cancelled events available for Director moderation', async () => {
    const user = userEvent.setup()
    await transact((database) => {
      database.events.find((event) => event.id === 'event-2').status = 'CANCELLED'
    })
    await renderEventsRoute('/events', authUsers.director)

    const eventCard = (await screen.findByRole('heading', { name: 'Hackathon Green Campus' })).closest('article')
    expect(screen.getByRole('heading', { name: 'Cancelled events' })).toBeInTheDocument()
    expect(within(eventCard).getByText('Cancelled')).toBeInTheDocument()
    await user.click(within(eventCard).getByRole('button', { name: 'Delete' }))
    const confirmation = await screen.findByRole('dialog', { name: 'Delete this event?' })
    await user.click(within(confirmation).getByRole('button', { name: 'Delete event' }))

    await waitFor(async () => expect(await eventsService.getById('event-2')).toBeNull())
  })

  it('shows registered participants only to the Association that owns an event', async () => {
    const associationTwo = {
      ...authUsers.association,
      id: 'association-2',
      associationId: 'association-2',
      name: 'Club Innovation & Technologies',
    }
    const { unmount } = await renderEventsRoute('/association/events', associationTwo)
    const eventCard = screen.getByRole('heading', { name: 'Hackathon Green Campus' }).closest('article')
    await userEvent.setup().click(within(eventCard).getByRole('button', { name: 'View participants' }))

    const dialog = await screen.findByRole('dialog', { name: /Participants — Hackathon Green Campus/ })
    expect(await within(dialog).findByRole('link', { name: 'Sam Student' })).toHaveAttribute('href', '/users/student-1')
    unmount()

    const associationOne = await renderEventsRoute('/association/events', authUsers.association)
    expect(await screen.findByText('No events published yet')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'View participants' })).not.toBeInTheDocument()
    await expect(eventsService.getRegistrations('event-2', authUsers.association.id))
      .rejects.toMatchObject({ code: 'FORBIDDEN' })
    await expect(eventsService.getRegistrations('event-1', associationTwo.id))
      .rejects.toMatchObject({ code: 'FORBIDDEN' })
    associationOne.unmount()
  })

  it('shows loading and empty states while fetching Association events', async () => {
    let resolveEvents
    const pendingEvents = new Promise((resolve) => {
      resolveEvents = resolve
    })
    vi.spyOn(eventsService, 'getAll').mockReturnValue(pendingEvents)

    await renderEventsRoute('/association/events', authUsers.association)
    expect(screen.getByRole('status')).toHaveTextContent('Loading your events')

    resolveEvents([])
    expect(await screen.findByText('No events published yet')).toBeInTheDocument()
  })

  it('shows a recoverable error when Association events fail to load', async () => {
    vi.spyOn(eventsService, 'getAll').mockRejectedValueOnce(new Error('Event data unavailable.'))
    await renderEventsRoute('/association/events', authUsers.association)

    expect(await screen.findByRole('alert')).toHaveTextContent('Event data unavailable.')
    expect(screen.getByRole('button', { name: 'Reload events' })).toBeInTheDocument()
  })

  it('uses persistent event registrations in the Student Dashboard after remounting', async () => {
    const user = userEvent.setup()
    const firstDashboard = await renderEventsRoute('/feed')
    const eventHeading = await screen.findByRole('heading', { name: 'Conférence IA responsable' })
    const eventCard = eventHeading.closest('article')
    await user.click(within(eventCard).getByRole('button', { name: 'Participate' }))
    const dialog = await screen.findByRole('dialog', { name: 'Register for Conférence IA responsable' })
    await user.type(within(dialog).getByRole('textbox', { name: 'Phone number' }), '+212 6 55 44 33 22')
    await user.click(within(dialog).getByRole('button', { name: 'Confirm registration' }))
    expect(await within(eventCard).findByText('2 participants')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Done' }))
    firstDashboard.unmount()

    await renderEventsRoute('/feed')
    const refreshedCard = (await screen.findByRole('heading', { name: 'Conférence IA responsable' })).closest('article')
    expect(await within(refreshedCard).findByText('You’re registered')).toBeInTheDocument()
    expect(within(refreshedCard).getByText('2 participants')).toBeInTheDocument()
    expect(within(refreshedCard).queryByRole('button', { name: 'Participate' })).not.toBeInTheDocument()
  })
})
