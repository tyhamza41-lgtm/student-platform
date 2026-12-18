import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert, Button, Input } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'
import { useTranslation } from '../../../context/PreferencesContext'
import { ROUTES } from '../../../constants/routes'
import { USER_ROLES } from '../../../constants/roles'
import * as authService from '../auth.service'
import AuthVisualShell from '../components/AuthVisualShell'

function MockLoginPage() {
  const { login, authError } = useAuth()
  const t = useTranslation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [signInError, setSignInError] = useState('')
  const [signingIn, setSigningIn] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSignInError('')
    setSigningIn(true)
    try {
      const user = await authService.authenticate(email, password)
      login(user)
      if (user.role === USER_ROLES.DIRECTOR) navigate(ROUTES.DIRECTOR.DASHBOARD, { replace: true })
      else if (user.role === USER_ROLES.ASSOCIATION) {
        navigate(user.mustChangePassword ? ROUTES.ASSOCIATION.CHANGE_PASSWORD : ROUTES.FEED, { replace: true })
      } else navigate(ROUTES.FEED, { replace: true })
    } catch (error) {
      setSignInError(error.message || 'Sign in failed.')
    } finally {
      setSigningIn(false)
    }
  }

  return (
    <AuthVisualShell
      footer={
        <>
          <span>{t('Don’t have an account?')} </span>
          <button type="button" onClick={() => navigate(ROUTES.AUTH.REGISTER)} className="nexus-auth-link font-bold underline-offset-4 hover:underline">
            {t('Create an account')}
          </button>
        </>
      }
    >
      <div className="mb-7">
        <h1 className="nexus-auth-title text-[32px] font-black tracking-tight">{t('Login')}</h1>
        <p className="nexus-auth-muted mt-1 text-sm">{t('Access your account.')}</p>
      </div>
      {(authError || signInError) && <Alert variant="danger" className="mb-4">{t(authError || signInError)}</Alert>}
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="login-email" className="sr-only">{t('Email address')}</label>
          <div className="relative">
            <span className="nexus-auth-icon pointer-events-none absolute start-0 top-1/2 -translate-y-1/2" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>
            </span>
            <Input
              id="login-email"
              type="email"
              dir="auto"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              placeholder={t('Email address')}
              required
              className="nexus-auth-input h-12 rounded-lg ps-10 pe-3 text-base"
            />
          </div>
        </div>
        <div>
          <label htmlFor="login-password" className="sr-only">{t('Password')}</label>
          <div className="relative">
            <span className="nexus-auth-icon pointer-events-none absolute start-0 top-1/2 -translate-y-1/2" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
            </span>
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              dir="auto"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              placeholder={t('Password')}
              required
              className="nexus-auth-input h-12 rounded-lg ps-10 pe-12 text-base"
            />
            <button
              type="button"
              aria-label={showPassword ? t('Hide password') : t('Show password')}
              onClick={() => setShowPassword((current) => !current)}
              className="nexus-auth-icon absolute end-2 top-1/2 -translate-y-1/2 rounded-lg p-2"
            >
              {showPassword ? (
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 3l18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 4.2A10.7 10.7 0 0 1 12 4c5.5 0 9 6 9 6a15 15 0 0 1-2.1 3.1M6.6 6.6C4.4 8.1 3 10 3 10s3.5 6 9 6c1 0 2-.2 2.8-.5"/></svg>
              ) : (
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>
              )}
            </button>
          </div>
        </div>
        <Button type="submit" isLoading={signingIn} className="nexus-auth-primary mt-2 h-13 w-full rounded-xl text-base font-bold">
          <span className="flex-1 text-center">{t('Sign in')}</span>
          <svg viewBox="0 0 24 24" className="me-1 size-5 rtl:rotate-180" fill="none" stroke="#159c73" strokeWidth="2.3"><path d="M5 12h13M13 7l5 5-5 5"/></svg>
        </Button>
      </form>
    </AuthVisualShell>
  )
}

export default MockLoginPage
