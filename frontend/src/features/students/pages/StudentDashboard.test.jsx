import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { AuthProvider } from '../../../context/AuthContext'
import { PreferencesProvider, PREFERENCES_STORAGE_KEY } from '../../../context/PreferencesContext'
import { AuthSession } from '../../../../tests/auth-test-utils'
import { users } from '../../../../tests/auth-fixtures'
import StudentDashboard from './StudentDashboard'
import PublicProfilePage from '../../profiles/pages/PublicProfilePage'
import { posts } from '../../../mocks/data/posts'
import { issues } from '../../../mocks/data/issues'
import { comments } from '../../../mocks/data/comments'
import { resetMockDatabase, transact } from '../../../mocks/mockDatabase'
import { clearMockSession, persistMockSession } from '../../auth/auth.service'
import * as commentsService from '../../comments/comments.service'
import * as issuesService from '../../issues/issues.service'
import * as postsService from '../../posts/posts.service'
import * as profilesService from '../../profiles/profiles.service'
import * as usersService from '../../users/users.service'

beforeEach(async () => {
  localStorage.clear()
  await resetMockDatabase()
  await transact((database) => {
    const eventOne = database.events.find((event) => event.id === 'event-1')
    const eventTwo = database.events.find((event) => event.id === 'event-2')
    if (eventOne) eventOne.date = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
    if (eventTwo) eventTwo.date = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

async function renderDashboard({
  postsData = posts,
  includeEvents = true,
  user = users.student,
  language = 'en',
  theme = 'light',
} = {}) {
  localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify({ language, theme }))
  if (!includeEvents) {
    await transact((database) => {
      database.events = []
      database.registrations = []
    })
  }
  const authenticatedUser = user
    ? { ...(await usersService.getById(user.id)), ...user }
    : null
  const result = render(
    <MemoryRouter initialEntries={['/feed']}>
      <PreferencesProvider>
        <AuthProvider>
          <AuthSession user={authenticatedUser}>
            <Routes>
              <Route
                path="/feed"
                element={<StudentDashboard postsData={postsData} />}
              />
              <Route path="/events" element={<h1>Events page</h1>} />
              <Route path="/issues" element={<h1>Class issues page</h1>} />
              <Route path="/profile" element={<h1>Profile page</h1>} />
              <Route path="/users/:userId" element={<PublicProfilePage />} />
            </Routes>
          </AuthSession>
        </AuthProvider>
      </PreferencesProvider>
    </MemoryRouter>,
  )

  if (authenticatedUser) {
    await userEvent.setup().click(
      screen.getByRole('button', { name: 'Initialize authenticated fixture' }),
    )
  }

  return result
}

function statisticsUser(id, name, classId, isRepresentative = false) {
  return {
    id,
    name,
    email: `${id}@example.test`,
    password: 'Password123!',
    role: 'STUDENT',
    classId,
    isActive: true,
    isRepresentative,
    ...(isRepresentative && {
      representativeStatus: 'ACTIVE',
      designation: 'REPRESENTATIVE',
    }),
  }
}

async function createClassStatisticsFixtures() {
  await transact((database) => {
    const classAUsers = [
      statisticsUser('stats-representative-a1', 'Representative A1', 'class-stats-a', true),
      statisticsUser('stats-representative-a2', 'Representative A2', 'class-stats-a', true),
      statisticsUser('stats-student-a', 'Student A', 'class-stats-a'),
    ]
    const classBUsers = [
      statisticsUser('stats-representative-b', 'Representative B', 'class-stats-b', true),
      statisticsUser('stats-student-b', 'Student B', 'class-stats-b'),
    ]
    database.users.push(...classAUsers, ...classBUsers)
    database.classes.push(
      {
        id: 'class-stats-a',
        name: 'Statistics Class A',
        institution: 'Test Institution',
        studentIds: classAUsers.map(({ id }) => id),
        representativeId: 'stats-representative-a1',
        activeRepresentativeIds: ['stats-representative-a1', 'stats-representative-a2'],
      },
      {
        id: 'class-stats-b',
        name: 'Statistics Class B',
        institution: 'Test Institution',
        studentIds: classBUsers.map(({ id }) => id),
        representativeId: 'stats-representative-b',
        activeRepresentativeIds: ['stats-representative-b'],
      },
    )
    database.issues.push(
      {
        id: 'stats-issue-a1',
        classId: 'class-stats-a',
        submittedById: 'stats-representative-a1',
        title: 'Statistics issue A1',
        description: 'Class A issue for statistics coverage.',
        submittedAt: '2026-12-01T10:00:00.000Z',
        status: 'PENDING',
      },
      {
        id: 'stats-issue-a2',
        classId: 'class-stats-a',
        submittedById: 'stats-representative-a2',
        title: 'Statistics issue A2',
        description: 'Another Class A issue for statistics coverage.',
        submittedAt: '2026-12-02T10:00:00.000Z',
        status: 'RESOLVED',
      },
      {
        id: 'stats-issue-b1',
        classId: 'class-stats-b',
        submittedById: 'stats-representative-b',
        title: 'Statistics issue B1',
        description: 'Class B issue for statistics coverage.',
        submittedAt: '2026-12-03T10:00:00.000Z',
        status: 'PENDING',
      },
    )
  })
}

function getStatValue(overview, title) {
  return within(overview).getByText(title).parentElement.querySelector('div.mt-1 > p')
}

describe('StudentDashboard', () => {
  it('translates all recent class issue status chips in Arabic', async () => {
    await renderDashboard({ language: 'ar', theme: 'dark' })

    expect(await screen.findByText('قيد المعالجة')).toBeInTheDocument()
    expect(screen.getByText('تمت المشاهدة')).toBeInTheDocument()
    expect(screen.getByText('تم الحل')).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('lang', 'ar')
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
  })

  it('renders personalized student dashboard content and mock statistics', async () => {
    await renderDashboard()

    expect(screen.getByRole('heading', { name: /welcome back, sam student/i })).toBeInTheDocument()
    expect(screen.getByText('Overview statistics')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Latest announcements' })).toBeInTheDocument()
    expect(screen.getByText('Events joined')).toBeInTheDocument()
    expect(screen.queryByText('My posts')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Quick actions' })).not.toBeInTheDocument()

    for (const post of posts) {
      expect(screen.getAllByText(post.authorName, { exact: true }).length).toBeGreaterThan(0)
    }
  })

  it('scopes representative and issue statistics to the authenticated user’s class', async () => {
    await createClassStatisticsFixtures()

    const classAView = await renderDashboard({
      user: { id: 'stats-representative-a1' },
      postsData: [],
      includeEvents: false,
    })
    const classAOverview = screen.getByRole('region', { name: 'Overview statistics' })
    await waitFor(() => {
      expect(getStatValue(classAOverview, 'Representatives')).toHaveTextContent('2')
      expect(getStatValue(classAOverview, 'Recent issues')).toHaveTextContent('2')
    })
    classAView.unmount()

    clearMockSession()
    const classBView = await renderDashboard({
      user: { id: 'stats-representative-b' },
      postsData: [],
      includeEvents: false,
    })
    try {
      const classBOverview = screen.getByRole('region', { name: 'Overview statistics' })
      await waitFor(() => {
        expect(getStatValue(classBOverview, 'Representatives')).toHaveTextContent('1')
        expect(getStatValue(classBOverview, 'Recent issues')).toHaveTextContent('1')
      })
      const recentIssuesCard = screen.getByRole('heading', { name: 'Recent class issues' })
        .closest('[aria-labelledby="recent-issues-heading"]')
      expect(within(recentIssuesCard).getByText('Statistics issue B1')).toBeInTheDocument()
      expect(within(recentIssuesCard).queryByText('Statistics issue A1')).not.toBeInTheDocument()
      expect(within(recentIssuesCard).queryByText('Statistics issue A2')).not.toBeInTheDocument()
    } finally {
      classBView.unmount()
    }
  })

  it('uses the class from a restored authenticated session for statistics', async () => {
    await createClassStatisticsFixtures()
    persistMockSession('stats-student-b')

    await renderDashboard({ user: null, postsData: [], includeEvents: false })

    expect(await screen.findByRole('heading', { name: 'Welcome back, Student B' })).toBeInTheDocument()
    const overview = screen.getByRole('region', { name: 'Overview statistics' })
    await waitFor(() => {
      expect(getStatValue(overview, 'Representatives')).toHaveTextContent('1')
      expect(getStatValue(overview, 'Recent issues')).toHaveTextContent('1')
    })
  })

  it('does not show class statistics for an account without a class assignment', async () => {
    await renderDashboard({
      user: { ...users.student, classId: null },
      postsData: [],
      includeEvents: false,
    })

    const overview = screen.getByRole('region', { name: 'Overview statistics' })
    expect(getStatValue(overview, 'Representatives')).toHaveTextContent('—')
    expect(getStatValue(overview, 'Recent issues')).toHaveTextContent('—')
  })

  it('does not show past events in the upcoming events panel', async () => {
    await transact((database) => {
      const pastEvent = database.events.find((event) => event.id === 'event-1')
      const upcomingEvent = database.events.find((event) => event.id === 'event-2')
      if (pastEvent) pastEvent.date = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      if (upcomingEvent) upcomingEvent.date = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    })

    await renderDashboard()

    const upcomingPanel = screen.getByRole('heading', { name: 'Upcoming events' })
      .closest('[aria-labelledby="upcoming-events-heading"]')
    expect(within(upcomingPanel).getByText('Hackathon Green Campus')).toBeInTheDocument()
    expect(within(upcomingPanel).queryByText('Conférence IA responsable')).not.toBeInTheDocument()
  })

  it('updates upcoming events and their statistic when an open dashboard crosses midnight', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.setSystemTime(new Date(2026, 11, 15, 23, 59, 50))
    await transact((database) => {
      database.events.find((event) => event.id === 'event-1').date =
        new Date(2026, 11, 15, 23, 59, 59).toISOString()
      database.events.find((event) => event.id === 'event-2').date =
        new Date(2026, 11, 16, 0, 0, 10).toISOString()
    })

    let view
    try {
      view = await renderDashboard()
      const upcomingPanel = screen.getByRole('heading', { name: 'Upcoming events' })
        .closest('[aria-labelledby="upcoming-events-heading"]')
      expect(within(upcomingPanel).getByText('Conférence IA responsable')).toBeInTheDocument()
      expect(within(upcomingPanel).getByText('Hackathon Green Campus')).toBeInTheDocument()

      await act(async () => {
        await vi.advanceTimersByTimeAsync(10_001)
      })

      expect(within(upcomingPanel).queryByText('Conférence IA responsable')).not.toBeInTheDocument()
      expect(within(upcomingPanel).getByText('Hackathon Green Campus')).toBeInTheDocument()
      const overview = screen.getByRole('region', { name: 'Overview statistics' })
      const upcomingStat = within(overview).getByText('Upcoming events').parentElement
      expect(within(upcomingStat).getByText('1', { exact: true })).toBeInTheDocument()
    } finally {
      view?.unmount()
      vi.useRealTimers()
    }
  })

  it.each([
    [
      { ...users.association, associationId: 'association-1', name: 'Bureau des Arts' },
      'Bureau des Arts',
      '1',
      '0',
    ],
    [
      {
        ...users.association,
        id: 'association-2',
        associationId: 'association-2',
        name: 'Club Innovation & Technologies',
      },
      'Club Innovation & Technologies',
      '0',
      '1',
    ],
  ])('renders role-appropriate dashboard information for %s', async (user, associationName, postCount, eventCount) => {
    await renderDashboard({ user })

    expect(screen.getByRole('heading', { name: `Welcome back, ${associationName}` })).toBeInTheDocument()
    expect(screen.getByText('Here is what is happening across campus and within your Association today.'))
      .toBeInTheDocument()
    expect(screen.getByText('Published posts')).toBeInTheDocument()
    expect(screen.getByText('Published events')).toBeInTheDocument()
    const associationStats = screen.getByRole('region', { name: 'Association overview statistics' })
    expect(within(associationStats).getByText(postCount, { exact: true })).toBeInTheDocument()
    expect(within(associationStats).getByText(eventCount, { exact: true })).toBeInTheDocument()
    expect(screen.queryByText('Events joined')).not.toBeInTheDocument()
    expect(screen.queryByText('Representatives')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'My class' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Recent class issues' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Latest announcements' })).toBeInTheDocument()
  })

  it('shows the authenticated Representative’s assigned class and class issues', async () => {
    await renderDashboard({
      user: users.representative,
      postsData: [],
      includeEvents: false,
    })

    const classCard = screen.getByRole('heading', { name: 'My class' })
      .closest('[aria-labelledby="class-overview-heading"]')
    expect(await within(classCard).findByText('GINF 2 — Génie Informatique')).toBeInTheDocument()
    expect(within(classCard).getAllByText('Omar Benali')).toHaveLength(2)

    const recentIssuesCard = screen.getByRole('heading', { name: 'Recent class issues' })
      .closest('[aria-labelledby="recent-issues-heading"]')
    for (const issue of issues) {
      expect(within(recentIssuesCard).getByText(issue.title)).toBeInTheDocument()
    }
  })

  it('restores the reassigned Representative’s current class and excludes previous-class issues', async () => {
    await transact((database) => {
      database.classes.push({
        id: 'class-dashboard-b',
        name: 'GINF 3 — Réseaux',
        institution: 'ENSA Marrakech',
        studentIds: [],
        representativeId: null,
        activeRepresentativeIds: [],
      })
      database.issues.push({
        id: 'issue-dashboard-b',
        classId: 'class-dashboard-b',
        submittedById: 'student-2',
        title: 'Class B network issue',
        description: 'A temporary dashboard test issue.',
        submittedAt: '2026-12-01T10:00:00.000Z',
        status: 'PENDING',
      })
    })
    await usersService.assignRepresentative('student-2', 'class-dashboard-b', 'director-1')

    const classAView = await renderDashboard({
      user: users.representative,
      postsData: [],
      includeEvents: false,
    })
    const classACard = screen.getByRole('heading', { name: 'My class' })
      .closest('[aria-labelledby="class-overview-heading"]')
    expect(await within(classACard).findByText('GINF 2 — Génie Informatique')).toBeInTheDocument()
    classAView.unmount()

    clearMockSession()
    await usersService.deactivateRepresentative('representative-1', 'director-1')
    await usersService.assignRepresentative('representative-1', 'class-dashboard-b', 'director-1')
    persistMockSession('representative-1')

    const classBView = await renderDashboard({
      user: null,
      postsData: [],
      includeEvents: false,
    })
    try {
      expect(await screen.findByRole('heading', { name: 'Welcome back, Omar Benali' })).toBeInTheDocument()
      const classBCard = screen.getByRole('heading', { name: 'My class' })
        .closest('[aria-labelledby="class-overview-heading"]')
      expect(await within(classBCard).findByText('GINF 3 — Réseaux')).toBeInTheDocument()
      expect(within(classBCard).getAllByText('Hamza Tya')).toHaveLength(2)
      expect(within(classBCard).getAllByText('Omar Benali')).toHaveLength(1)
      expect(within(classBCard).queryByText('GINF 2 — Génie Informatique')).not.toBeInTheDocument()

      const recentIssuesCard = screen.getByRole('heading', { name: 'Recent class issues' })
        .closest('[aria-labelledby="recent-issues-heading"]')
      expect(await within(recentIssuesCard).findByText('Class B network issue')).toBeInTheDocument()
      expect(within(recentIssuesCard).queryByText(issues[0].title)).not.toBeInTheDocument()
    } finally {
      classBView.unmount()
    }
  })

  it('shows an explicit empty state when the authenticated account has no class', async () => {
    await renderDashboard({
      user: { ...users.student, classId: null },
      postsData: [],
      includeEvents: false,
    })

    const classCard = screen.getByRole('heading', { name: 'My class' })
      .closest('[aria-labelledby="class-overview-heading"]')
    expect(within(classCard).getByRole('status')).toHaveTextContent(
      'No class is assigned to this account.',
    )
    expect(within(classCard).queryByText('GINF 2 — Génie Informatique')).not.toBeInTheDocument()

    const recentIssuesCard = screen.getByRole('heading', { name: 'Recent class issues' })
      .closest('[aria-labelledby="recent-issues-heading"]')
    expect(within(recentIssuesCard).getByRole('status')).toHaveTextContent(
      'No class is assigned to this account.',
    )
    for (const issue of issues) {
      expect(within(recentIssuesCard).queryByText(issue.title)).not.toBeInTheDocument()
    }
  })

  it('does not use the seeded class for a Director without a class assignment', async () => {
    await renderDashboard({
      user: users.director,
      postsData: [],
      includeEvents: false,
    })

    const overview = screen.getByRole('region', { name: 'Overview statistics' })
    expect(getStatValue(overview, 'Representatives')).toHaveTextContent('—')
    expect(getStatValue(overview, 'Recent issues')).toHaveTextContent('—')

    const classCard = screen.getByRole('heading', { name: 'My class' })
      .closest('[aria-labelledby="class-overview-heading"]')
    expect(within(classCard).getByRole('status')).toHaveTextContent(
      'No class is assigned to this account.',
    )
    expect(within(classCard).queryByText('GINF 2 — Génie Informatique')).not.toBeInTheDocument()

    const recentIssuesCard = screen.getByRole('heading', { name: 'Recent class issues' })
      .closest('[aria-labelledby="recent-issues-heading"]')
    expect(within(recentIssuesCard).getByRole('status')).toHaveTextContent(
      'No class is assigned to this account.',
    )
    for (const issue of issues) {
      expect(within(recentIssuesCard).queryByText(issue.title)).not.toBeInTheDocument()
    }
  })

  it('announces loading and reports errors for class panel requests', async () => {
    const representatives = await usersService.getRepresentatives({
      classId: 'class-ginf-2',
      isActive: true,
    })
    const classIssues = await issuesService.getAll({ classId: 'class-ginf-2' })
    let resolveRepresentatives
    let resolveIssues
    const representativesPromise = new Promise((resolve) => { resolveRepresentatives = resolve })
    const issuesPromise = new Promise((resolve) => { resolveIssues = resolve })
    vi.spyOn(usersService, 'getRepresentatives').mockReturnValue(
      representativesPromise,
    )
    vi.spyOn(issuesService, 'getAll').mockReturnValue(
      issuesPromise,
    )

    const loadingView = await renderDashboard({ postsData: [], includeEvents: false })
    const overview = screen.getByRole('region', { name: 'Overview statistics' })
    expect(within(overview).getByRole('status')).toHaveTextContent('Loading class statistics…')
    const classCard = screen.getByRole('heading', { name: 'My class' })
      .closest('[aria-labelledby="class-overview-heading"]')
    const recentIssuesCard = screen.getByRole('heading', { name: 'Recent class issues' })
      .closest('[aria-labelledby="recent-issues-heading"]')
    expect(within(classCard).getByRole('status')).toHaveTextContent('Loading classes…')
    expect(within(recentIssuesCard).getByRole('status')).toHaveTextContent('Loading class issues…')

    await act(async () => {
      resolveRepresentatives(representatives)
      resolveIssues(classIssues)
    })
    loadingView.unmount()

    vi.restoreAllMocks()
    vi.spyOn(usersService, 'getRepresentatives').mockRejectedValue(
      new Error('Class representatives could not be loaded.'),
    )
    vi.spyOn(issuesService, 'getAll').mockRejectedValue(
      new Error('Class issues could not be loaded.'),
    )
    await renderDashboard({ postsData: [], includeEvents: false })

    const erroredClassCard = screen.getByRole('heading', { name: 'My class' })
      .closest('[aria-labelledby="class-overview-heading"]')
    expect(await within(erroredClassCard).findByRole('alert'))
      .toHaveTextContent('Class representatives could not be loaded.')
    expect(within(erroredClassCard).getByRole('button', { name: 'Try again' })).toBeInTheDocument()

    const erroredIssuesCard = screen.getByRole('heading', { name: 'Recent class issues' })
      .closest('[aria-labelledby="recent-issues-heading"]')
    expect(await within(erroredIssuesCard).findByRole('alert'))
      .toHaveTextContent('Class issues could not be loaded.')
    expect(within(erroredIssuesCard).getByRole('button', { name: 'Try again' })).toBeInTheDocument()

    const erroredOverview = screen.getByRole('region', { name: 'Overview statistics' })
    expect(within(erroredOverview).getByRole('alert')).toHaveTextContent(
      'Class representatives could not be loaded.',
    )
    const retryUser = userEvent.setup()
    vi.mocked(usersService.getRepresentatives).mockResolvedValue(representatives)
    vi.mocked(issuesService.getAll).mockResolvedValue(classIssues)
    await retryUser.click(within(erroredOverview).getByRole('button', { name: 'Try again' }))
    await waitFor(() => {
      expect(getStatValue(erroredOverview, 'Representatives')).toHaveTextContent('1')
      expect(getStatValue(erroredOverview, 'Recent issues')).toHaveTextContent('3')
    })
  })

  it('opens the class representative public profile from the class card', async () => {
    const user = userEvent.setup()
    await renderDashboard()

    const classCard = screen.getByRole('heading', { name: 'My class' })
      .closest('[aria-labelledby="class-overview-heading"]')
    await user.click(within(classCard).getAllByRole('link', { name: "View Omar Benali's profile" })[0])

    expect(await screen.findByRole('heading', { name: 'Omar Benali' })).toBeInTheDocument()
    expect(screen.getByText('Class/Group: GINF 2 — Génie Informatique (class-ginf-2)')).toBeInTheDocument()
  })

  it('uses the representative’s latest database avatar in the class overview', async () => {
    const avatarUrl = 'data:image/jpeg;base64,current-representative-photo'
    await profilesService.update('representative-1', { avatarUrl }, 'representative-1')
    await renderDashboard()

    const classCard = screen.getByRole('heading', { name: 'My class' })
      .closest('[aria-labelledby="class-overview-heading"]')
    const representativeAvatar = await within(classCard).findByRole('img', {
      name: 'Omar Benali, class representative',
    })

    expect(representativeAvatar).toHaveAttribute('src', avatarUrl)
  })

  it('resolves current profile photos for post and comment authors', async () => {
    const avatarUrl = 'data:image/jpeg;base64,current-post-author-photo'
    const post = await postsService.create({
      classId: 'class-ginf-2',
      content: 'Current profile photo sync test.',
    }, 'representative-1')
    await commentsService.add({
      postId: post.id,
      content: 'Current comment photo sync test.',
    }, 'representative-1')
    await profilesService.update('representative-1', { avatarUrl }, 'representative-1')
    const user = userEvent.setup()
    await renderDashboard({ postsData: [post], includeEvents: false })

    const postArticle = screen.getByText(post.content).closest('article')
    const authorAvatar = await within(postArticle).findByRole('img', { name: 'Omar Benali profile' })
    expect(authorAvatar).toHaveAttribute('src', avatarUrl)

    await user.click(within(postArticle).getByRole('button', {
      name: `Show comments for post by ${post.authorName}`,
    }))
    const commentAvatars = await within(postArticle).findAllByRole('img', {
      name: 'Omar Benali profile',
    })
    expect(commentAvatars).toHaveLength(2)
    expect(commentAvatars.every((avatar) => avatar.getAttribute('src') === avatarUrl)).toBe(true)
  })

  it('uses the current Association name for Post and comment attribution', async () => {
    const post = await postsService.create({
      content: 'Association profile name refresh test.',
    }, 'association-1')
    await commentsService.add({
      postId: post.id,
      content: 'Association author name refresh comment.',
    }, 'association-1')
    await profilesService.update('association-1', { name: 'Arts Collective' }, 'association-1')
    const latestPost = await postsService.getById(post.id)
    const user = userEvent.setup()
    await renderDashboard({ postsData: [latestPost], includeEvents: false })

    const postArticle = screen.getByText(latestPost.content).closest('article')
    expect(within(postArticle).getByRole('link', { name: "View Arts Collective's profile" }))
      .toHaveAttribute('href', '/users/association-1')
    await user.click(within(postArticle).getByRole('button', {
      name: 'Show comments for post by Arts Collective',
    }))
    const profileLinks = await within(postArticle).findAllByRole('link', { name: 'Arts Collective' })
    expect(profileLinks).toHaveLength(2)
    expect(profileLinks.every((link) => link.getAttribute('href') === '/users/association-1')).toBe(true)
  })

  it('resolves current profile photos in reaction and event participant lists', async () => {
    const avatarUrl = 'data:image/jpeg;base64,current-participant-photo'
    await profilesService.update('student-2', { avatarUrl }, 'student-2')
    const user = userEvent.setup()
    await renderDashboard()

    const post = screen.getByText(posts[0].content).closest('article')
    await user.click(within(post).getByRole('button', { name: /View users who liked this post/ }))
    const dialog = await screen.findByRole('dialog', { name: 'People who liked this post' })
    expect(await within(dialog).findByRole('img', { name: 'Hamza Tya profile' }))
      .toHaveAttribute('src', avatarUrl)
    await user.click(within(dialog).getByRole('button', { name: 'Close' }))

    const event = screen.getByRole('heading', { name: 'Conférence IA responsable' }).closest('article')
    const participantLink = within(event).getByRole('link', { name: "View Hamza Tya's profile" })
    expect(participantLink.querySelector('img')).toHaveAttribute('src', avatarUrl)
  })

  it('opens event participant profiles from the participant photos', async () => {
    const user = userEvent.setup()
    await renderDashboard()
    const eventCard = await screen.findByRole('heading', { name: 'Conférence IA responsable' })
    await user.click(within(eventCard.closest('article')).getByRole('link', { name: "View Hamza Tya's profile" }))

    expect(await screen.findByRole('heading', { name: 'Hamza Tya' })).toBeInTheDocument()
    expect(screen.getByText('Class/Group: GINF 2 — Génie Informatique (class-ginf-2)')).toBeInTheDocument()
  })

  it('handles like, dislike, switching, and removing reactions', async () => {
    const user = userEvent.setup()
    await renderDashboard()

    const feed = screen.getByRole('heading', { name: 'Latest announcements' }).closest('section')
    const firstPost = within(feed).getAllByRole('article')[0]
    const likeButton = within(firstPost).getByRole('button', { name: `Like post by ${posts[0].authorName}` })
    const dislikeButton = within(firstPost).getByRole('button', { name: `Dislike post by ${posts[0].authorName}` })
    const likeCount = within(firstPost).getByRole('button', { name: /View users who liked this post/ })
    const dislikeCount = within(firstPost).getByRole('button', { name: /View users who disliked this post/ })

    await waitFor(() => expect(likeButton).toBeEnabled())
    await user.click(likeButton)
    expect(likeButton).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(likeCount).toHaveTextContent(String(posts[0].likeCount + 1)))

    await waitFor(() => expect(likeButton).toBeEnabled())
    await user.click(likeButton)
    expect(likeButton).toHaveAttribute('aria-pressed', 'false')
    await waitFor(() => expect(likeCount).toHaveTextContent(String(posts[0].likeCount)))

    await waitFor(() => expect(dislikeButton).toBeEnabled())
    await user.click(dislikeButton)
    expect(dislikeButton).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(dislikeCount).toHaveTextContent(String(posts[0].dislikeCount + 1)))

    await waitFor(() => expect(dislikeButton).toBeEnabled())
    await user.click(dislikeButton)
    expect(dislikeButton).toHaveAttribute('aria-pressed', 'false')
    await waitFor(() => expect(dislikeCount).toHaveTextContent(String(posts[0].dislikeCount)))

    await waitFor(() => expect(dislikeButton).toBeEnabled())
    await user.click(dislikeButton)
    await waitFor(() => expect(dislikeButton).toHaveAttribute('aria-pressed', 'true'))
    await waitFor(() => expect(likeButton).toBeEnabled())
    await user.click(likeButton)
    await waitFor(() => expect(likeButton).toHaveAttribute('aria-pressed', 'true'))
    expect(likeButton).toHaveAttribute('aria-pressed', 'true')
    expect(dislikeButton).toHaveAttribute('aria-pressed', 'false')
    await waitFor(() => expect(likeCount).toHaveTextContent(String(posts[0].likeCount + 1)))
    expect(dislikeCount).toHaveTextContent(String(posts[0].dislikeCount))

    await waitFor(() => expect(dislikeButton).toBeEnabled())
    await user.click(dislikeButton)
    await waitFor(() => expect(dislikeButton).toHaveAttribute('aria-pressed', 'true'))
    expect(dislikeButton).toHaveAttribute('aria-pressed', 'true')
    expect(likeButton).toHaveAttribute('aria-pressed', 'false')
    await waitFor(() => expect(likeCount).toHaveTextContent(String(posts[0].likeCount)))
    expect(dislikeCount).toHaveTextContent(String(posts[0].dislikeCount + 1))
  })

  it('keeps reactions independent across multiple posts', async () => {
    const user = userEvent.setup()
    await renderDashboard()

    const feed = screen.getByRole('heading', { name: 'Latest announcements' }).closest('section')
    const postArticles = within(feed).getAllByRole('article')
    const firstLike = within(postArticles[0]).getByRole('button', { name: `Like post by ${posts[0].authorName}` })
    const secondLike = within(postArticles[1]).getByRole('button', { name: `Like post by ${posts[1].authorName}` })

    await waitFor(() => expect(firstLike).toBeEnabled())
    await user.click(firstLike)
    await waitFor(() => expect(firstLike).toHaveAttribute('aria-pressed', 'true'))
    expect(secondLike).toHaveAttribute('aria-pressed', 'false')

    await waitFor(() => expect(secondLike).toBeEnabled())
    await user.click(secondLike)
    await waitFor(() => expect(secondLike).toHaveAttribute('aria-pressed', 'true'))
    expect(firstLike).toHaveAttribute('aria-pressed', 'true')
    expect(secondLike).toHaveAttribute('aria-pressed', 'true')
  })

  it('opens a comments preview', async () => {
    const user = userEvent.setup()
    await renderDashboard()

    const commentsButton = screen.getByRole('button', { name: `Show comments for post by ${posts[0].authorName}` })
    await user.click(commentsButton)

    expect(commentsButton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Merci pour le rappel, Omar !')).toBeInTheDocument()
    expect(screen.getByText(`${comments.filter((comment) => comment.postId === posts[0].id).length} comments`)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: `Hide comments for post by ${posts[0].authorName}` }))
    expect(screen.queryByText('Merci pour le rappel, Omar !')).not.toBeInTheDocument()
  })

  it('shows the correct comment count and an empty state for posts without comments', async () => {
    const user = userEvent.setup()
    await renderDashboard()

    const feed = screen.getByRole('heading', { name: 'Latest announcements' }).closest('section')
    const postArticles = within(feed).getAllByRole('article')
    const emptyPost = postArticles.find((article) => within(article).queryByText(posts[3].content))
    const emptyCommentsButton = within(emptyPost).getByRole('button', { name: `Show comments for post by ${posts[3].authorName}` })

    expect(within(emptyPost).getByText('0 comments')).toBeInTheDocument()
    await user.click(emptyCommentsButton)
    expect(within(emptyPost).getByText('No comments yet.')).toBeInTheDocument()
  })

  it('validates event registration and updates participation after successful submission', async () => {
    const user = userEvent.setup()
    await renderDashboard()

    const eventHeading = await screen.findByRole('heading', { name: 'Conférence IA responsable' })
    const eventCard = eventHeading.closest('article')
    const participateButton = within(eventCard).getByRole('button', { name: 'Participate' })

    await user.click(participateButton)
    const dialog = await screen.findByRole('dialog', { name: 'Register for Conférence IA responsable' })
    const phone = within(dialog).getByRole('textbox', { name: 'Phone number' })
    const submit = within(dialog).getByRole('button', { name: 'Confirm registration' })

    await user.click(submit)
    expect(await within(dialog).findByText('Enter your phone number to register.')).toBeInTheDocument()

    await user.type(phone, '555abc')
    await user.click(submit)
    expect(await within(dialog).findByText('Enter a valid phone number with 7 to 15 digits.')).toBeInTheDocument()

    await user.clear(phone)
    await user.type(phone, '+212612345678')
    const message = within(dialog).getByRole('textbox', { name: 'Message (optional)' })
    await user.type(message, 'I will arrive early.')
    await user.click(submit)

    expect(await screen.findByRole('dialog', { name: 'Registration confirmed' })).toBeInTheDocument()
    expect(within(eventCard).getByText('2 participants')).toBeInTheDocument()
    expect(within(eventCard).getByText('You’re registered')).toBeInTheDocument()
    expect(within(eventCard).queryByRole('button', { name: 'Participate' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel participation' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    const secondEventHeading = screen.getByRole('heading', { name: 'Hackathon Green Campus' })
    const secondEventCard = secondEventHeading.closest('article')
    expect(within(secondEventCard).getByText('You’re registered')).toBeInTheDocument()
    expect(within(secondEventCard).queryByRole('button', { name: 'Participate' })).not.toBeInTheDocument()
    expect(within(secondEventCard).getByText('1 participant')).toBeInTheDocument()
  })

  it('renders class issues without adding quick actions', async () => {
    await renderDashboard()

    for (const issue of issues) {
      expect(screen.getByText(issue.title)).toBeInTheDocument()
    }
    expect(screen.getByText('IN PROGRESS')).toBeInTheDocument()
    expect(screen.getByText('VIEWED')).toBeInTheDocument()
    expect(screen.getByText('RESOLVED')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Quick actions' })).not.toBeInTheDocument()
  })

  it('uses the available width when only posts or only events exist', async () => {
    const { container: eventsOnly } = await renderDashboard({ postsData: [] })
    expect(screen.queryByRole('heading', { name: 'Latest announcements' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument()
    expect(eventsOnly.querySelector('[data-dashboard-layout="events-only"]')).toBeInTheDocument()
  })

  it('renders a full-width feed and no empty events section when posts exist alone', async () => {
    await renderDashboard({ postsData: posts, includeEvents: false })

    expect(screen.getByRole('heading', { name: 'Latest announcements' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Upcoming events' })).not.toBeInTheDocument()
    expect(document.querySelector('[data-dashboard-layout="posts-only"]')).toBeInTheDocument()
  })

  it('shows contextual empty states when neither posts nor events exist', async () => {
    await renderDashboard({ postsData: [], includeEvents: false })

    expect(screen.getByText('No campus posts yet')).toBeInTheDocument()
    expect(screen.getByText('No upcoming events')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Latest announcements' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Upcoming events' })).not.toBeInTheDocument()
  })
})
