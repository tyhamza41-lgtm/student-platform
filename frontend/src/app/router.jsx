/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router'

import MainLayout from '../layouts/MainLayout'
import PublicLayout from '../layouts/PublicLayout'
import NotFoundPage from '../components/common/NotFoundPage'
import { ROUTES } from '../constants/routes'
import { USER_ROLES } from '../constants/roles'
import {
  PublicOnlyRoute,
  RequireAuth,
  RequireRepresentative,
  RequireRole,
} from './RouteGuards'

const StudentDashboard = lazy(() => import('../features/students/pages/StudentDashboard'))
const EventsListPage = lazy(() => import('../features/events/pages/EventsListPage'))
const EventDetailsPage = lazy(() => import('../features/events/pages/EventDetailsPage'))
const EventFormPage = lazy(() => import('../features/events/pages/EventFormPage'))
const AssociationEventsPage = lazy(() => import('../features/events/pages/AssociationEventsPage'))
const PostDetailsPage = lazy(() => import('../features/posts/pages/PostDetailsPage'))
const PostFormPage = lazy(() => import('../features/posts/pages/PostFormPage'))
const MyPostsPage = lazy(() => import('../features/posts/pages/MyPostsPage'))
const IssuesListPage = lazy(() => import('../features/issues/pages/IssuesListPage'))
const IssueDetailsPage = lazy(() => import('../features/issues/pages/IssueDetailsPage'))
const IssueFormPage = lazy(() => import('../features/issues/pages/IssueFormPage'))
const ProfilePage = lazy(() => import('../features/profiles/pages/ProfilePage'))
const PublicProfilePage = lazy(() => import('../features/profiles/pages/PublicProfilePage'))
const MyActivityPage = lazy(() => import('../features/activity/pages/MyActivityPage'))
const DirectorDashboard = lazy(() => import('../features/director/pages/DirectorDashboard'))
const StudentsPage = lazy(() => import('../features/director/pages/StudentsPage'))
const AssociationsPage = lazy(() => import('../features/director/pages/AssociationsPage'))
const RepresentativesPage = lazy(() => import('../features/director/pages/RepresentativesPage'))
const MockLoginPage = lazy(() => import('../features/auth/pages/MockLoginPage'))
const StudentRegistrationPage = lazy(() => import('../features/auth/pages/StudentRegistrationPage'))
const ChangePasswordPage = lazy(() => import('../features/auth/pages/ChangePasswordPage'))
const SettingsPage = lazy(() => import('../features/settings/pages/SettingsPage'))

function RoutePage({ children }) {
  return (
    <Suspense fallback={<p role="status" className="p-6 text-center text-sm text-slate-500">Loading page…</p>}>
      {children}
    </Suspense>
  )
}

const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <RoutePage><PublicLayout /></RoutePage>,
        children: [
          {
            path: ROUTES.AUTH.LOGIN,
            element: <MockLoginPage />,
          },
          {
            path: ROUTES.AUTH.REGISTER,
            element: <StudentRegistrationPage />,
          },
        ],
      },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <RoutePage><MainLayout /></RoutePage>,
        children: [
          {
            path: ROUTES.HOME,
            element: <Navigate to={ROUTES.FEED} replace />,
          },
          {
            path: ROUTES.ASSOCIATION.CHANGE_PASSWORD,
            element: (
              <RequireRole roles={[USER_ROLES.ASSOCIATION]}>
                <ChangePasswordPage />
              </RequireRole>
            ),
          },
          {
            path: ROUTES.FEED,
            element: <StudentDashboard />,
          },
          {
            path: ROUTES.POSTS.DETAIL(':postId'),
            element: <PostDetailsPage />,
          },
          {
            path: ROUTES.POSTS.EDIT(':postId'),
            element: <PostFormPage />,
          },
          {
            path: ROUTES.EVENTS,
            element: <EventsListPage />,
          },
          {
            path: ROUTES.EVENT_DETAILS(':eventId'),
            element: <EventDetailsPage />,
          },
          {
            path: ROUTES.ISSUES,
            element: <IssuesListPage />,
          },
          {
            path: ROUTES.ISSUE_DETAILS(':issueId'),
            element: <IssueDetailsPage />,
          },
          {
            path: ROUTES.ISSUE_EDIT(':issueId'),
            element: (
              <RequireRepresentative>
                <IssueFormPage />
              </RequireRepresentative>
            ),
          },
          {
            path: ROUTES.PROFILE,
            element: <ProfilePage />,
          },
          {
            path: ROUTES.SETTINGS,
            element: <SettingsPage />,
          },
          {
            path: ROUTES.USER_PROFILE(':userId'),
            element: <PublicProfilePage />,
          },
          {
            path: ROUTES.STUDENT.MY_ACTIVITY,
            element: <MyActivityPage />,
          },
          {
            path: ROUTES.REPRESENTATIVE.CREATE_POST,
            element: (
              <RequireRepresentative>
                <PostFormPage />
              </RequireRepresentative>
            ),
          },
          {
            path: ROUTES.REPRESENTATIVE.CREATE_ISSUE,
            element: (
              <RequireRepresentative>
                <IssueFormPage />
              </RequireRepresentative>
            ),
          },
          {
            path: ROUTES.REPRESENTATIVE.MY_POSTS,
            element: (
              <RequireRepresentative>
                <MyPostsPage />
              </RequireRepresentative>
            ),
          },
          {
            path: ROUTES.ASSOCIATION.MY_POSTS,
            element: (
              <RequireRole roles={[USER_ROLES.ASSOCIATION]}>
                <MyPostsPage />
              </RequireRole>
            ),
          },
          {
            path: ROUTES.ASSOCIATION.MY_EVENTS,
            element: (
              <RequireRole roles={[USER_ROLES.ASSOCIATION]}>
                <AssociationEventsPage />
              </RequireRole>
            ),
          },
          {
            path: ROUTES.ASSOCIATION.CREATE_POST,
            element: (
              <RequireRole roles={[USER_ROLES.ASSOCIATION]}>
                <PostFormPage />
              </RequireRole>
            ),
          },
          {
            path: ROUTES.ASSOCIATION.CREATE_EVENT,
            element: (
              <RequireRole roles={[USER_ROLES.ASSOCIATION]}>
                <EventFormPage />
              </RequireRole>
            ),
          },
          {
            path: ROUTES.ASSOCIATION.EDIT_EVENT(':eventId'),
            element: (
              <RequireRole roles={[USER_ROLES.ASSOCIATION]}>
                <EventFormPage />
              </RequireRole>
            ),
          },
          {
            path: ROUTES.DIRECTOR.DASHBOARD,
            element: (
              <RequireRole roles={[USER_ROLES.DIRECTOR]}>
                <DirectorDashboard />
              </RequireRole>
            ),
          },
          {
            path: ROUTES.DIRECTOR.CREATE_POST,
            element: (
              <RequireRole roles={[USER_ROLES.DIRECTOR]}>
                <PostFormPage />
              </RequireRole>
            ),
          },
          {
            path: ROUTES.DIRECTOR.STUDENTS,
            element: (
              <RequireRole roles={[USER_ROLES.DIRECTOR]}>
                <StudentsPage />
              </RequireRole>
            ),
          },
          {
            path: ROUTES.DIRECTOR.ASSOCIATIONS,
            element: (
              <RequireRole roles={[USER_ROLES.DIRECTOR]}>
                <AssociationsPage />
              </RequireRole>
            ),
          },
          {
            path: ROUTES.DIRECTOR.REPRESENTATIVES,
            element: (
              <RequireRole roles={[USER_ROLES.DIRECTOR]}>
                <RepresentativesPage />
              </RequireRole>
            ),
          },
          {
            path: ROUTES.DIRECTOR.ISSUES,
            element: (
              <RequireRole roles={[USER_ROLES.DIRECTOR]}>
                <IssuesListPage directorMode />
              </RequireRole>
            ),
          },
          {
            path: ROUTES.DIRECTOR.ISSUE_DETAILS(':issueId'),
            element: (
              <RequireRole roles={[USER_ROLES.DIRECTOR]}>
                <IssueDetailsPage directorMode />
              </RequireRole>
            ),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])

export default router
