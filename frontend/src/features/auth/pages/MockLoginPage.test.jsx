import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { AuthProvider } from '../../../context/AuthContext'
import { PreferencesProvider, usePreferences } from '../../../context/PreferencesContext'
import { getMockDatabaseSnapshot, resetMockDatabase } from '../../../mocks/mockDatabase'
import MockLoginPage from './MockLoginPage'
import * as authService from '../auth.service'
import * as directorService from '../../director/director.service'
import StudentRegistrationPage from './StudentRegistrationPage'
import * as profilesService from '../../profiles/profiles.service'

beforeEach(async () => {
  localStorage.clear()
  document.documentElement.lang = 'en'
  document.documentElement.dir = 'ltr'
  document.documentElement.dataset.theme = 'light'
  await resetMockDatabase()
})

function LanguageTestControls() {
  const { setLanguage } = usePreferences()
  return (
    <div>
      <button type="button" onClick={() => setLanguage('en')}>Use English</button>
      <button type="button" onClick={() => setLanguage('fr')}>Use French</button>
      <button type="button" onClick={() => setLanguage('ar')}>Use Arabic</button>
    </div>
  )
}

function renderLogin(initialRoute = '/login', { languageControls = false } = {}) {
  render(
    <PreferencesProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AuthProvider>
          {languageControls && <LanguageTestControls />}
          <Routes>
            <Route path="/login" element={<MockLoginPage />} />
            <Route path="/register" element={<StudentRegistrationPage />} />
            <Route path="/feed" element={<h1>Student feed</h1>} />
            <Route path="/director/dashboard" element={<h1>Director dashboard</h1>} />
            <Route path="/association/change-password" element={<h1>Change password</h1>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    </PreferencesProvider>,
  )
}

describe('credential login', () => {
  it('signs in a seeded Student by email and password', async () => {
    const user = userEvent.setup()
    renderLogin()
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'sam@studentplatform.ma')
    await user.type(document.querySelector('#login-password'), 'Password123!')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('heading', { name: 'Student feed' })).toBeInTheDocument()
  })

  it('signs in the Director by role-derived routing', async () => {
    const user = userEvent.setup()
    renderLogin()
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'direction@studentplatform.ma')
    await user.type(document.querySelector('#login-password'), 'Password123!')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('heading', { name: 'Director dashboard' })).toBeInTheDocument()
  })

  it('rejects invalid credentials', async () => {
    const user = userEvent.setup()
    renderLogin()
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'sam@studentplatform.ma')
    await user.type(document.querySelector('#login-password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
  })

  it('requires a dynamically loaded class and automatically authenticates a successful registration', async () => {
    const user = userEvent.setup()
    renderLogin('/register')

    const classSelect = document.getElementById('register-class')
    await waitFor(() => expect(classSelect).toBeEnabled())
    expect(classSelect).toHaveAttribute('aria-required', 'true')
    await user.click(classSelect)
    expect(within(screen.getByRole('listbox')).getByRole('option', {
      name: /GINF 2 — Génie Informatique/,
    })).toBeInTheDocument()
    await user.keyboard('{Escape}')

    await user.type(screen.getByRole('textbox', { name: 'Full name' }), 'Registered Browser Student')
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'browser.registered@studentplatform.ma')
    await user.type(document.querySelector('#register-password'), 'Browser123!')
    await user.type(document.querySelector('#register-confirm-password'), 'Browser123!')

    await user.click(screen.getByRole('button', { name: 'Create my account' }))
    expect(classSelect).toHaveAttribute('aria-invalid', 'true')
    expect(localStorage.getItem(authService.MOCK_AUTH_SESSION_KEY)).toBeNull()
    const classError = screen.getByRole('alert')
    expect(classError).toHaveTextContent('Class / Group selection is required.')
    expect(document.activeElement).toHaveAttribute('aria-invalid', 'true')
    expect(document.activeElement).toHaveAttribute('aria-describedby', 'register-class-error')

    await user.click(classSelect)
    await user.click(within(screen.getByRole('listbox')).getByRole('option', {
      name: 'GINF 2 — Génie Informatique',
    }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(classSelect).toHaveAttribute('aria-invalid', 'false')
    expect(classSelect).not.toHaveAttribute('aria-describedby')
    await user.click(screen.getByRole('button', { name: 'Create my account' }))

    expect(await screen.findByRole('heading', { name: 'Student feed' })).toBeInTheDocument()
    const snapshot = await getMockDatabaseSnapshot()
    const registered = snapshot.users.find((account) => account.email === 'browser.registered@studentplatform.ma')
    expect(registered).toMatchObject({ role: 'STUDENT', classId: 'class-ginf-2' })
    expect(localStorage.getItem(authService.MOCK_AUTH_SESSION_KEY)).toBe(registered.id)
    await expect(authService.restoreMockSession()).resolves.toMatchObject({
      id: registered.id,
      classId: 'class-ginf-2',
    })
    await expect(profilesService.getById(registered.id)).resolves.toMatchObject({
      classId: 'class-ginf-2',
      classGroup: { id: 'class-ginf-2', name: 'GINF 2 — Génie Informatique' },
    })
  })

  it('updates Login copy and errors when switching between English, French, and Arabic', async () => {
      const user = userEvent.setup()
      renderLogin('/login', { languageControls: true })

      expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
      expect(screen.getByRole('textbox', { name: 'Email address' })).toHaveAttribute(
        'placeholder',
        'Email address',
      )

      await user.click(screen.getByRole('button', { name: 'Use French' }))
      expect(document.documentElement.lang).toBe('fr')
      expect(document.documentElement.dir).toBe('ltr')
      expect(screen.getByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
      expect(screen.getByRole('textbox', { name: 'Adresse email' })).toHaveAttribute(
        'placeholder',
        'Adresse email',
      )

      await user.click(screen.getByRole('button', { name: 'Use Arabic' }))
      expect(document.documentElement.lang).toBe('ar')
      expect(document.documentElement.dir).toBe('rtl')
      expect(screen.getByRole('heading', { name: 'تسجيل الدخول' })).toBeInTheDocument()
      expect(screen.getByRole('textbox', { name: 'عنوان البريد الإلكتروني' })).toHaveAttribute(
        'placeholder',
        'عنوان البريد الإلكتروني',
      )
      expect(screen.getByPlaceholderText('كلمة المرور')).toHaveAttribute('dir', 'auto')
      expect(screen.getByRole('button', { name: 'إظهار كلمة المرور' })).toBeInTheDocument()

      await user.type(screen.getByRole('textbox', { name: 'عنوان البريد الإلكتروني' }), 'bad@example.test')
      await user.type(document.querySelector('#login-password'), 'wrong-password')
      await user.click(screen.getByRole('button', { name: 'تسجيل الدخول' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('البريد الإلكتروني أو كلمة المرور غير صحيحة.')
    })

  it('translates Student Registration fields, helper states, and validation while switching languages', async () => {
      const user = userEvent.setup()
      renderLogin('/register', { languageControls: true })

      expect(await screen.findByRole('heading', { name: 'Create an account' })).toBeInTheDocument()
      expect(screen.getByRole('textbox', { name: 'Full name' })).toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Use French' }))
      expect(document.documentElement.lang).toBe('fr')
      expect(document.documentElement.dir).toBe('ltr')
      expect(screen.getByRole('heading', { name: 'Créer un compte' })).toBeInTheDocument()
      expect(screen.getByRole('textbox', { name: 'Nom complet' })).toBeInTheDocument()
      expect(screen.getAllByRole('combobox', { name: 'Classe / Groupe' })).toHaveLength(2)

      await user.click(screen.getByRole('button', { name: 'Use Arabic' }))
      expect(document.documentElement.lang).toBe('ar')
      expect(document.documentElement.dir).toBe('rtl')
      expect(screen.getByRole('heading', { name: 'إنشاء حساب' })).toBeInTheDocument()
      expect(screen.getByRole('textbox', { name: 'الاسم الكامل' })).toHaveAttribute('dir', 'auto')
      const classSelect = document.getElementById('register-class')
      await user.type(screen.getByRole('textbox', { name: 'الاسم الكامل' }), 'Nadia Student')
      const email = screen.getByRole('textbox', { name: 'عنوان البريد الإلكتروني' })
      await user.type(email, 'sam@studentplatform.ma')
      await user.type(document.querySelector('#register-password'), 'Password123!')
      await user.type(document.querySelector('#register-confirm-password'), 'Password123!')
      await user.click(screen.getByRole('button', { name: 'إنشاء حسابي' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('اختيار الشعبة / المجموعة مطلوب.')
      expect(document.activeElement).toHaveAttribute('aria-invalid', 'true')
      expect(document.activeElement).toHaveAttribute('aria-describedby', 'register-class-error')
      expect(classSelect).toHaveAttribute('aria-invalid', 'true')

      await user.click(classSelect)
      const classListbox = screen.getByRole('listbox', { name: 'الشعبة / المجموعة' })
      const ginfOption = within(classListbox).getByRole('option', {
        name: 'GINF 2 — Génie Informatique',
      })
      expect(ginfOption).toBeInTheDocument()
      await user.click(ginfOption)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(classSelect).toHaveAttribute('aria-invalid', 'false')
    expect(classSelect).not.toHaveAttribute('aria-describedby')
      await user.click(screen.getByRole('button', { name: 'إنشاء حسابي' }))
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'عنوان البريد الإلكتروني «sam@studentplatform.ma» مستخدم بالفعل.',
      )
  })

  it('announces a missing class and focuses the selector in French LTR', async () => {
  const user = userEvent.setup()
  renderLogin('/register', { languageControls: true })

  await user.click(screen.getByRole('button', { name: 'Use French' }))
  expect(document.documentElement.lang).toBe('fr')
  expect(document.documentElement.dir).toBe('ltr')
  await user.type(screen.getByRole('textbox', { name: 'Nom complet' }), 'French Validation')
  await user.type(screen.getByRole('textbox', { name: 'Adresse email' }), 'french.validation@example.test')
  await user.type(document.querySelector('#register-password'), 'French123!')
  await user.type(document.querySelector('#register-confirm-password'), 'French123!')

  await user.click(screen.getByRole('button', { name: 'Créer mon compte' }))

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'La sélection d’une classe / d’un groupe est obligatoire.',
  )
  expect(document.activeElement).toHaveAttribute('aria-invalid', 'true')
  expect(document.activeElement).toHaveAttribute('aria-describedby', 'register-class-error')
  })

  it('supports Student registration and the Association temporary-password lifecycle', async () => {
    const student = await authService.registerStudent({
      name: 'Registered Student',
      email: 'registered@studentplatform.ma',
      password: 'Student123!',
      confirmPassword: 'Student123!',
      classId: 'class-ginf-2',
    })
    expect(student).toMatchObject({ role: 'STUDENT', classId: 'class-ginf-2' })
    await expect(authService.authenticate(student.email, 'Student123!')).resolves.toMatchObject({ id: student.id })

    const association = await directorService.createAssociation({
      name: 'Temporary Club',
      email: 'temporary.club@studentplatform.ma',
      password: 'Temp1234!',
      confirmPassword: 'Temp1234!',
      description: '',
    }, 'director-1')
    const snapshot = await getMockDatabaseSnapshot()
    const account = snapshot.users.find((user) => user.associationId === association.id)
    expect(account).toMatchObject({ mustChangePassword: true, isActive: true })
    await expect(authService.authenticate(account.email, 'Temp1234!')).resolves.toMatchObject({ mustChangePassword: true })
    await authService.changePassword(account.id, 'Temp1234!', 'Changed123!', 'Changed123!')
    await expect(authService.authenticate(account.email, 'Changed123!')).resolves.toMatchObject({ mustChangePassword: false })
  })

  it('persists and restores the mock session and rejects duplicate or invalid registration data', async () => {
    const student = await authService.registerStudent({
      name: 'Persisted Student',
      email: 'persisted.student@studentplatform.ma',
      password: 'Persist123!',
      confirmPassword: 'Persist123!',
      classId: 'class-ginf-2',
    })
    authService.persistMockSession(student.id)
    expect(localStorage.getItem(authService.MOCK_AUTH_SESSION_KEY)).toBe(student.id)
    await expect(authService.restoreMockSession()).resolves.toMatchObject({ id: student.id })

    await expect(authService.registerStudent({
      name: 'Duplicate Student',
      email: 'persisted.student@studentplatform.ma',
      password: 'Duplicate123!',
      confirmPassword: 'Duplicate123!',
      classId: 'class-ginf-2',
    })).rejects.toMatchObject({ code: 'CONFLICT' })

    await expect(authService.registerStudent({
      name: 'Missing Class Student',
      email: 'missing.class@studentplatform.ma',
      password: 'Missing123!',
      confirmPassword: 'Missing123!',
    })).rejects.toMatchObject({ code: 'VALIDATION_ERROR' })

    await expect(authService.registerStudent({
      name: 'Invalid Class Student',
      email: 'invalid.class@studentplatform.ma',
      password: 'Invalid123!',
      confirmPassword: 'Invalid123!',
      classId: 'missing-class',
    })).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })
})
