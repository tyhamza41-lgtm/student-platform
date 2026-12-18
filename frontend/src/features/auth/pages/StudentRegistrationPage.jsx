import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert, Button, Input } from '../../../components/ui'
import { useTranslation } from '../../../context/PreferencesContext'
import { useAuth } from '../../../context/AuthContext'
import { ROUTES } from '../../../constants/routes'
import { getCollection } from '../../../mocks/mockDatabase'
import * as authService from '../auth.service'
import AuthVisualShell from '../components/AuthVisualShell'
import ClassGroupSelect from '../components/ClassGroupSelect'

function getRegistrationErrorMessage(error, t) {
  const message = error?.message
  const duplicateEmail = message?.match(/^Email "([^"]+)" is already in use\.$/)
  if (duplicateEmail) {
    return t('Email "{email}" is already in use.', { email: duplicateEmail[1] })
  }
  return t(message || 'Account registration failed.')
}

function StudentRegistrationPage() {
  const t = useTranslation()
  const navigate = useNavigate()
  const { login } = useAuth()
  const [draft, setDraft] = useState({ name: '', email: '', password: '', confirmPassword: '', classId: '' })
  const [classes, setClasses] = useState([])
  const [classesLoading, setClassesLoading] = useState(true)
  const [classesError, setClassesError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [classError, setClassError] = useState('')
  const [classFocusRequest, setClassFocusRequest] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    getCollection('classes')
      .then((records) => {
        if (active) setClasses(records)
      })
      .catch((loadError) => {
        if (active) setClassesError(loadError.message || 'Classes could not be loaded.')
      })
      .finally(() => {
        if (active) setClassesLoading(false)
      })
    return () => { active = false }
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (!draft.classId) {
      setClassError(t('Class / Group selection is required.'))
      setClassFocusRequest((request) => request + 1)
      return
    }
    setClassError('')
    setSubmitting(true)
    try {
      const student = await authService.registerStudent(draft)
      login(student)
      navigate(ROUTES.FEED, { replace: true })
    } catch (saveError) {
      setError(getRegistrationErrorMessage(saveError, t))
    } finally {
      setSubmitting(false)
    }
  }

  function update(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  return (
    <AuthVisualShell
      compact
      footer={
        <>
          <span>{t('Already registered?')} </span>
          <button type="button" onClick={() => navigate(ROUTES.AUTH.LOGIN)} className="nexus-auth-link font-bold underline-offset-4 hover:underline">
            {t('Sign in')}
          </button>
        </>
      }
    >
      <div className="mb-5 sm:mb-6">
        <h1 className="nexus-auth-title text-[30px] font-black tracking-tight">{t('Create an account')}</h1>
        <p className="nexus-auth-muted mt-1 text-sm">{t('Join the NEXUS student community.')}</p>
      </div>
      {error && <Alert variant="danger" className="mb-3">{t(error)}</Alert>}
      {classesError && <Alert variant="danger" className="mb-3">{t(classesError)}</Alert>}
      <form className="grid min-w-0 gap-x-5 gap-y-3 sm:grid-cols-2" onSubmit={handleSubmit}>
        {[
          ['register-name', 'Full name', 'text', draft.name, (e) => update('name', e.target.value)],
          ['register-email', 'Email address', 'email', draft.email, (e) => update('email', e.target.value)],
          ['register-password', 'Password', showPassword ? 'text' : 'password', draft.password, (e) => update('password', e.target.value)],
          ['register-confirm-password', 'Confirm password', showPassword ? 'text' : 'password', draft.confirmPassword, (e) => update('confirmPassword', e.target.value)],
        ].map(([id, placeholder, type, value, onChange]) => (
          <div key={id} className={id === 'register-password' || id === 'register-confirm-password' ? '' : 'sm:col-span-2'}>
            <label htmlFor={id} className="sr-only">{t(placeholder)}</label>
            <Input
              id={id}
              type={type}
              dir="auto"
              value={value}
              onChange={onChange}
              placeholder={t(placeholder)}
              required
              className="nexus-auth-input h-11 rounded-lg px-3 text-sm"
            />
          </div>
        ))}
        <div className="min-w-0 sm:col-span-2">
          <ClassGroupSelect
            id="register-class"
            label={t('Class / Group')}
            value={draft.classId}
            onChange={(value) => {
              update('classId', value)
              setClassError('')
            }}
            options={classes.map((studentClass) => ({
              value: studentClass.id,
              label: studentClass.name,
            }))}
            placeholder={classesLoading ? t('Loading classes…') : t('Select a class / group')}
            disabled={classesLoading || Boolean(classesError)}
            required
            error={classError}
            focusRequest={classFocusRequest}
          />
        </div>
        <div className="sm:col-span-2">
          <button type="button" onClick={() => setShowPassword((value) => !value)} className="nexus-auth-link text-xs font-bold">
            {t(showPassword ? 'Hide passwords' : 'Show passwords')}
          </button>
        </div>
        <Button type="submit" className="nexus-auth-primary h-12 rounded-xl text-sm font-bold sm:col-span-2" isLoading={submitting}>
          <span className="flex-1 text-center">{t('Create my account')}</span>
          <svg viewBox="0 0 24 24" className="me-1 size-5 rtl:rotate-180" fill="none" stroke="#159c73" strokeWidth="2.3"><path d="M5 12h13M13 7l5 5-5 5"/></svg>
        </Button>
      </form>
    </AuthVisualShell>
  )
}

export default StudentRegistrationPage
