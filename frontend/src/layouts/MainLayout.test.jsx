import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '../context/AuthContext'
import { AuthSession } from '../../tests/auth-test-utils'
import { users } from '../../tests/auth-fixtures'
import MainLayout from './MainLayout'

beforeEach(() => {
  localStorage.clear()
})

async function renderLayout(user = users.student, initialPath = '/feed') {
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <AuthSession user={user}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/feed" element={<h1>Dashboard content</h1>} />
              <Route path="/director/dashboard" element={<h1>Director dashboard content</h1>} />
              <Route path="/director/posts/create" element={<h1>Create Post content</h1>} />
              <Route path="/director/students" element={<h1>User management content</h1>} />
              <Route path="/director/associations" element={<h1>Association management content</h1>} />
              <Route path="/director/representatives" element={<h1>Representative management content</h1>} />
              <Route path="/director/issues" element={<h1>Class Issues content</h1>} />
              <Route path="/events" element={<h1>Events content</h1>} />
              <Route path="/my-activity" element={<h1>My Activity content</h1>} />
              <Route path="/profile" element={<h1>Profile content</h1>} />
              <Route path="/settings" element={<h1>Settings content</h1>} />
            </Route>
          </Routes>
        </AuthSession>
      </AuthProvider>
    </MemoryRouter>,
  )

  await userEvent.setup().click(
    screen.getByRole('button', { name: 'Initialize authenticated fixture' }),
  )
}

describe('MainLayout', () => {
  it('keeps the desktop sidebar and topbar sticky in the shared shell', async () => {
    await renderLayout()

    const sidebar = screen.getByRole('complementary', { name: 'Main navigation' })
    expect(sidebar.className).toContain('sticky')
    expect(sidebar.className).toContain('xl:top-5')

    for (const topbar of screen.getAllByRole('banner')) {
      expect(topbar.parentElement.className).toContain('sticky')
    }

    expect(within(sidebar).getByRole('link', { name: 'NEXUS — go to home' })).toBeInTheDocument()
  })

  it('uses bottom navigation without a mobile sidebar drawer or hamburger', async () => {
    await renderLayout()

    expect(screen.queryByRole('button', { name: /open sidebar|close sidebar/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Main navigation' })).not.toBeInTheDocument()

    const mobileNavigation = screen.getByRole('navigation', { name: 'Mobile navigation' })
    expect(within(mobileNavigation).getByRole('link', { name: 'Events' })).toHaveAttribute('href', '/events')
  })

  it('moves Director destinations into the profile menu and removes the mobile More tab', async () => {
    const user = userEvent.setup()
    await renderLayout(users.director, '/director/dashboard')

    const mobileNavigation = screen.getByRole('navigation', { name: 'Mobile navigation' })
    expect(within(mobileNavigation).queryByRole('button', { name: 'More' })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Additional navigation' })).not.toBeInTheDocument()
    expect(within(mobileNavigation).getAllByRole('listitem')).toHaveLength(4)
    expect(
      within(screen.getByRole('complementary', { name: 'Main navigation' }))
        .getByRole('link', { name: 'Feed / Posts' }),
    ).toHaveAttribute('href', '/feed')
    expect(within(mobileNavigation).getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/director/dashboard',
    )

    async function openProfileMenu() {
      await user.click(screen.getByRole('button', { name: 'Open user menu' }))
      return screen.getByRole('menu')
    }

    const menu = await openProfileMenu()
    const expectedItems = [
      'My Profile',
      'Dashboard',
      'Feed',
      'User Deletion',
      'Associations Management',
      'Representatives Management',
      'Settings',
      'Sign out',
    ]
    expect(within(menu).getAllByRole('menuitem').map((item) => item.textContent.trim()))
      .toEqual(expectedItems)
    await user.keyboard('{Escape}')

    const destinations = [
      ['My Profile', 'Profile content'],
      ['Dashboard', 'Director dashboard content'],
      ['Feed', 'Dashboard content'],
      ['User Deletion', 'User management content'],
      ['Associations Management', 'Association management content'],
      ['Representatives Management', 'Representative management content'],
      ['Settings', 'Settings content'],
    ]
    for (const [itemName, headingName] of destinations) {
      const currentMenu = await openProfileMenu()
      await user.click(within(currentMenu).getByRole('menuitem', { name: itemName }))
      expect(await screen.findByRole('heading', { name: headingName })).toBeInTheDocument()
    }

    const currentMenu = await openProfileMenu()
    await user.click(within(currentMenu).getByRole('menuitem', { name: 'Sign out' }))
    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument()
  })

  it.each([
    ['Student', users.student, ['Profile']],
    ['Representative', users.representative, ['Create Post', 'Create Class Issue', 'My Posts', 'Profile']],
    ['Association', users.association, ['Class Issues', 'My Activity', 'Profile']],
  ])('preserves %s secondary destinations in the mobile More menu', async (_role, account, expectedItems) => {
    const user = userEvent.setup()
    await renderLayout(account)
    const mobileNavigation = screen.getByRole('navigation', { name: 'Mobile navigation' })
    await user.click(within(mobileNavigation).getByRole('button', { name: 'More' }))
    const moreNavigation = screen.getByRole('navigation', { name: 'Additional navigation' })
    for (const item of expectedItems) {
      expect(within(moreNavigation).getByRole('link', { name: item })).toBeInTheDocument()
    }
    expect(screen.queryByRole('link', { name: 'Associations Management' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Representatives Management' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'User Deletion' })).not.toBeInTheDocument()
  })
})
