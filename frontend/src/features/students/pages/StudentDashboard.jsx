import { useEffect, useState } from 'react'
import { useAuth } from '../../../context/AuthContext'
import NavigationIcon from '../../../components/navigation/NavigationIcon'
import { Button, Card } from '../../../components/ui'
import { USER_ROLES } from '../../../constants/roles'
import { useTranslation } from '../../../context/PreferencesContext'
import { users } from '../../../mocks/data/users'
import * as postsService from '../../posts/posts.service'
import * as eventsService from '../../events/events.service'
import WelcomeSection from '../components/WelcomeSection'
import StudentStats from '../components/StudentStats'
import RecentPosts from '../components/RecentPosts'
import UpcomingEvents from '../components/UpcomingEvents'
import ClassOverview from '../components/ClassOverview'
import RecentClassIssues from '../components/RecentClassIssues'

const developmentStudent = users.find((user) => user.id === 'student-1')

function DashboardEmptyState({ title, description, icon }) {
  const t = useTranslation()
  return (
    <Card
      padding="none"
      className="flex min-h-44 flex-col items-start justify-center rounded-2xl border-dashed border-slate-300 bg-white p-6"
      role="status"
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        <NavigationIcon name={icon} className="size-5" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-slate-900">{t(title)}</h2>
      <p className="mt-1 max-w-md text-sm leading-6 text-slate-500">{t(description)}</p>
    </Card>
  )
}

function ClassInformation({ classId, stacked = false }) {
  const classKey = typeof classId === 'string' && classId.trim() ? classId : 'unassigned'
  return (
    <div className={`grid min-w-0 gap-5 ${stacked ? '' : 'md:grid-cols-2'}`}>
      <ClassOverview key={`overview-${classKey}`} classId={classId} />
      <RecentClassIssues key={`issues-${classKey}`} classId={classId} />
    </div>
  )
}

function AssociationStats({ posts, events, associationId }) {
  const t = useTranslation()
  const statistics = [
    {
      label: 'Published posts',
      value: posts.filter((post) => post.associationId === associationId).length,
    },
    {
      label: 'Published events',
      value: events.filter((event) => (
        event.ownerType === USER_ROLES.ASSOCIATION && event.ownerId === associationId
      )).length,
    },
  ]

  return (
    <section aria-label={t('Association overview statistics')} className="grid gap-3 sm:grid-cols-2">
      {statistics.map((statistic) => (
        <Card key={statistic.label} padding="sm" className="rounded-2xl border-slate-200/75">
          <p className="text-xs font-semibold text-slate-500">{t(statistic.label)}</p>
          <p className="mt-2 text-2xl font-bold text-slate-950">{statistic.value}</p>
        </Card>
      ))}
    </section>
  )
}

function StudentDashboard({ postsData }) {
  const { currentUser } = useAuth()
  const t = useTranslation()
  const isAssociation = currentUser?.role === USER_ROLES.ASSOCIATION
  const [loadedPosts, setLoadedPosts] = useState(postsData ?? [])
  const [postsLoading, setPostsLoading] = useState(postsData === undefined)
  const [postsError, setPostsError] = useState('')
  const [postsReload, setPostsReload] = useState(0)
  const [loadedEvents, setLoadedEvents] = useState([])
  const [dashboardNow, setDashboardNow] = useState(() => Date.now())
  const [eventsLoading, setEventsLoading] = useState(true)
  const [eventsError, setEventsError] = useState('')
  const [eventsReload, setEventsReload] = useState(0)
  const [registeredEventIds, setRegisteredEventIds] = useState(new Set())

  useEffect(() => {
    if (postsData !== undefined) return undefined

    let active = true
    postsService.getAll({ status: 'PUBLISHED' })
      .then((records) => {
        if (active) {
          setLoadedPosts(records.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)))
        }
      })
      .catch((error) => {
        if (active) setPostsError(error.message || 'Posts could not be loaded.')
      })
      .finally(() => {
        if (active) setPostsLoading(false)
      })
    return () => { active = false }
  }, [postsData, postsReload])

  useEffect(() => {
    let active = true
    async function loadEvents() {
      try {
        const canParticipate = currentUser?.role === 'STUDENT' && currentUser.isActive !== false
        const [records, registrations] = await Promise.all([
          eventsService.getAll({ status: 'PUBLISHED' }),
          canParticipate ? eventsService.getMyRegistrations(currentUser.id) : Promise.resolve([]),
        ])
        if (active) {
          setLoadedEvents(records)
          setRegisteredEventIds(new Set(registrations.map((registration) => registration.eventId)))
          setEventsError('')
        }
      } catch (error) {
        if (active) setEventsError(error.message || 'Events could not be loaded.')
      } finally {
        if (active) setEventsLoading(false)
      }
    }
    loadEvents()
    return () => { active = false }
  }, [currentUser?.id, currentUser?.isActive, currentUser?.role, eventsReload])

  useEffect(() => {
    if (isAssociation) return undefined

    const nextMidnight = new Date(dashboardNow)
    nextMidnight.setHours(24, 0, 0, 0)
    const nextEventTime = loadedEvents.reduce((next, event) => {
      const timestamp = new Date(event.date).getTime()
      return timestamp > dashboardNow && timestamp < next ? timestamp : next
    }, Number.POSITIVE_INFINITY)
    const nextUpdateAt = Math.min(nextMidnight.getTime(), nextEventTime)
    const timeout = setTimeout(
      () => setDashboardNow(Date.now()),
      Math.max(0, nextUpdateAt - dashboardNow) + 1,
    )
    return () => clearTimeout(timeout)
  }, [dashboardNow, isAssociation, loadedEvents])

  const student = isAssociation
    ? { name: currentUser?.name || 'Association' }
    : {
        ...developmentStudent,
        ...currentUser,
        name: currentUser?.name || developmentStudent?.name || 'Student',
        avatarUrl: currentUser?.avatarUrl || developmentStudent?.avatarUrl,
      }

  const hasPosts = loadedPosts.length > 0
  const upcomingEvents = loadedEvents.filter((event) => new Date(event.date).getTime() > dashboardNow)
  const hasEvents = upcomingEvents.length > 0
  const showEventsPanel = hasEvents || eventsLoading || Boolean(eventsError)

  function removePost(postId) {
    setLoadedPosts((current) => current.filter((post) => post.id !== postId))
  }

  function renderPosts() {
    if (postsLoading) {
      return <p role="status" className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">{t('Loading campus posts…')}</p>
    }
    if (postsError) {
      return (
        <Card className="space-y-3">
          <p role="alert" className="text-sm text-red-700">{t(postsError)}</p>
          <Button size="sm" variant="outline" onClick={() => {
            setPostsLoading(true)
            setPostsError('')
            setPostsReload((count) => count + 1)
          }}>{t('Try again')}</Button>
        </Card>
      )
    }
    if (hasPosts) {
      return <RecentPosts posts={loadedPosts} onPostDeleted={removePost} />
    }
    return null
  }

  function updateRegisteredEvent(updatedEvent) {
    setLoadedEvents((current) => current.map((event) => (
      event.id === updatedEvent.id ? updatedEvent : event
    )))
    setRegisteredEventIds((current) => new Set(current).add(updatedEvent.id))
  }

  function renderEventsPanel(layout = 'stacked') {
    if (eventsLoading) {
      return <Card role="status" className="text-sm text-slate-500">{t('Loading upcoming events…')}</Card>
    }
    if (eventsError) {
      return (
        <Card className="space-y-3">
          <p role="alert" className="text-sm text-red-700">{t(eventsError)}</p>
          <Button size="sm" variant="outline" onClick={() => {
            setEventsLoading(true)
            setEventsError('')
            setEventsReload((count) => count + 1)
          }}>{t('Try again')}</Button>
        </Card>
      )
    }
    if (hasEvents) {
      return (
        <UpcomingEvents
          events={upcomingEvents}
          registeredEventIds={registeredEventIds}
          onEventRegistered={updateRegisteredEvent}
          layout={layout}
        />
      )
    }
    return null
  }

  return (
    <div className="-mt-4 min-w-0 space-y-6 sm:-mt-5">
      <div className="space-y-4 sm:space-y-5">
        <WelcomeSection student={student} isAssociation={isAssociation} />
        {isAssociation ? (
          <AssociationStats
            posts={loadedPosts}
            events={loadedEvents}
            associationId={currentUser.associationId || currentUser.id}
          />
        ) : (
          <StudentStats
            classId={currentUser?.classId}
            events={upcomingEvents}
            registeredEventIds={registeredEventIds}
          />
        )}
      </div>

      {hasPosts && showEventsPanel ? (
        <div
          data-dashboard-layout="feed-and-events"
          className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(292px,1fr)]"
        >
          {renderPosts()}
          <aside
            className="min-w-0 space-y-5"
            aria-label={t(isAssociation ? 'Association dashboard information' : 'Student dashboard information')}
          >
            {renderEventsPanel()}
            {!isAssociation && <ClassInformation classId={currentUser?.classId} stacked />}
          </aside>
        </div>
      ) : (
        <div
          data-dashboard-layout={hasPosts ? 'posts-only' : showEventsPanel ? 'events-only' : 'empty'}
          className="min-w-0 space-y-6"
        >
          {(hasPosts || postsLoading || postsError) && renderPosts()}
          {!hasPosts && showEventsPanel && !postsLoading && !postsError && (
            <DashboardEmptyState
              title="No campus posts yet"
              description="Campus announcements and updates will appear here when they are shared."
              icon="file-text"
            />
          )}
          {showEventsPanel && renderEventsPanel('wide')}
          {!hasPosts && !hasEvents && !postsLoading && !postsError && !eventsLoading && !eventsError && (
            <div className="grid min-w-0 gap-5 md:grid-cols-2">
              <DashboardEmptyState
                title="No campus posts yet"
                description="Class announcements and campus updates will appear here when they are shared."
                icon="file-text"
              />
              <DashboardEmptyState
                title="No upcoming events"
                description="There are no events scheduled right now. Check back soon for activities on campus."
                icon="calendar-days"
              />
            </div>
          )}
          {!isAssociation && <ClassInformation classId={currentUser?.classId} />}
        </div>
      )}
    </div>
  )
}

export default StudentDashboard
