
export const ROUTES = {
  HOME: '/',
  
  AUTH: {
    LOGIN: '/login',
    REGISTER: '/register',
  },

  FEED: '/feed',
  POSTS: {
    DETAIL: (postId) => `/posts/${postId}`,
    EDIT: (postId) => `/posts/${postId}/edit`,
  },
  EVENTS: '/events',
  EVENT_DETAILS: (eventId) => `/events/${eventId}`,
  ISSUES: '/issues',
  ISSUE_DETAILS: (issueId) => `/issues/${issueId}`,
  ISSUE_EDIT: (issueId) => `/issues/${issueId}/edit`,

  PROFILE: '/profile',
  USER_PROFILE: (userId) => `/users/${userId}`,
  SETTINGS: '/settings',

  STUDENT: {
    MY_ACTIVITY: '/my-activity',
  },

  REPRESENTATIVE: {
    CREATE_POST: '/posts/create',
    CREATE_ISSUE: '/issues/create',
    MY_POSTS: '/my-posts',
  },

  ASSOCIATION: {
    CHANGE_PASSWORD: '/association/change-password',
    MY_POSTS: '/association/posts',
    MY_EVENTS: '/association/events',
    EDIT_EVENT: (eventId) => `/association/events/${eventId}/edit`,
    CREATE_POST: '/association/posts/create',
    CREATE_EVENT: '/association/events/create',
  },

  DIRECTOR: {
    DASHBOARD: '/director/dashboard',
    CREATE_POST: '/director/posts/create',
    STUDENTS: '/director/students',
    ASSOCIATIONS: '/director/associations',
    REPRESENTATIVES: '/director/representatives',
    ISSUES: '/director/issues',
    ISSUE_DETAILS: (issueId) => `/director/issues/${issueId}`,
  },
}
