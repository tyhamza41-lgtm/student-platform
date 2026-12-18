import { useEffect, useRef, useState } from 'react'
import { Alert, Badge, Button, Card, ConfirmDialog, EmptyState, FormField, Input, Modal, Table, Textarea } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'
import { useTranslation } from '../../../context/PreferencesContext'
import * as directorService from '../director.service'
import DirectorPageHeader from '../components/DirectorPageHeader'

const EMPTY_DRAFT = { name: '', email: '', password: '', confirmPassword: '', description: '' }

function AssociationsPage() {
  const { currentUser } = useAuth()
  const t = useTranslation()
  const [associations, setAssociations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [success, setSuccess] = useState('')
  const [reload, setReload] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [editingAssociation, setEditingAssociation] = useState(null)
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [passwordDraft, setPasswordDraft] = useState({ newPassword: '', confirmPassword: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [busy, setBusy] = useState(false)
  const formRef = useRef(null)
  const fieldToFocus = useRef(null)

  useEffect(() => {
    if (!formOpen || !fieldToFocus.current) return
    const field = formRef.current?.elements.namedItem(fieldToFocus.current)
    if (field && typeof field.focus === 'function') field.focus()
    fieldToFocus.current = null
  }, [fieldErrors, formOpen])

  useEffect(() => {
    let active = true
    async function loadAssociations() {
      setLoading(true)
      setError('')
      try {
        const records = await directorService.getAssociations(currentUser.id)
        if (active) setAssociations(records.sort((a, b) => a.name.localeCompare(b.name)))
      } catch (loadError) {
        if (active) setError(loadError.message || 'Associations could not be loaded.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadAssociations()
    return () => { active = false }
  }, [currentUser.id, reload])

  function openCreateForm() {
    setEditingAssociation(null)
    setDraft(EMPTY_DRAFT)
    setFieldErrors({})
    setActionError('')
    setFormOpen(true)
  }

  function openEditForm(association) {
    setEditingAssociation(association)
    setDraft({
      name: association.name || '',
      description: association.description || '',
    })
    setPasswordDraft({ newPassword: '', confirmPassword: '' })
    setFieldErrors({})
    setActionError('')
    setFormOpen(true)
  }

  async function handleSaveAssociation(event) {
    event.preventDefault()
    const form = event.currentTarget
    const validationErrors = {}
    const controls = Array.from(form.elements)

    controls.forEach((control) => {
      if (!control.name) return
      if (control.validity.valueMissing) {
        validationErrors[control.name] = t('This field is required.')
      } else if (control.validity.typeMismatch && control.type === 'email') {
        validationErrors[control.name] = t('Enter a valid email address.')
      }
    })

    if (!draft.name.trim()) {
      validationErrors.name = t('This field is required.')
    }

    if (editingAssociation) {
      const changingPassword = passwordDraft.newPassword || passwordDraft.confirmPassword
      if (changingPassword && !passwordDraft.newPassword) {
        validationErrors.newPassword = t('This field is required.')
      }
      if (changingPassword && !passwordDraft.confirmPassword) {
        validationErrors.confirmNewPassword = t('This field is required.')
      }
      if (
        passwordDraft.newPassword &&
        passwordDraft.confirmPassword &&
        passwordDraft.newPassword !== passwordDraft.confirmPassword
      ) {
        validationErrors.confirmNewPassword = t('Password and confirmation must match.')
      }
    } else if (
      draft.password &&
      draft.confirmPassword &&
      draft.password !== draft.confirmPassword
    ) {
      validationErrors.confirmPassword = t('Password and confirmation must match.')
    }

    if (Object.keys(validationErrors).length > 0) {
      fieldToFocus.current = controls.find((control) => validationErrors[control.name])?.name || null
      setFieldErrors(validationErrors)
      return
    }

    setFieldErrors({})
    setBusy(true)
    setActionError('')
    setSuccess('')
    try {
      if (editingAssociation) {
        const updated = await directorService.updateAssociation(
          editingAssociation.id,
          draft,
          currentUser.id,
        )
        if (passwordDraft.newPassword || passwordDraft.confirmPassword) {
          await directorService.resetAssociationPassword(
            editingAssociation.id,
            passwordDraft.newPassword,
            passwordDraft.confirmPassword,
            currentUser.id,
          )
        }
        setAssociations((current) => current.map((item) => item.id === updated.id ? updated : item))
        setSuccess(t('{name} was updated.', { name: updated.name }))
      } else {
        const created = await directorService.createAssociation(draft, currentUser.id)
        setAssociations((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name)))
        setSuccess(t('{name} was added.', { name: created.name }))
      }
      setFormOpen(false)
    } catch (saveError) {
      setActionError(saveError.message || 'The association could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteAssociation() {
    if (!deleteTarget) return
    setActionError('')
    setSuccess('')
    try {
      await directorService.deleteAssociation(deleteTarget.id, currentUser.id)
      setAssociations((current) => current.filter((item) => item.id !== deleteTarget.id))
      setSuccess(t('{name} was deleted.', { name: deleteTarget.name }))
    } catch (deleteError) {
      setActionError(deleteError.message || 'The association could not be deleted.')
    } finally {
      setDeleteTarget(null)
    }
  }

  async function handleToggleActive(association) {
    setActionError('')
    setSuccess('')
    setBusy(true)
    try {
      const updated = await directorService.setAssociationActive(
        association.id,
        !association.isActive,
        currentUser.id,
      )
      setAssociations((current) => current.map((item) => item.id === updated.id ? updated : item))
      setSuccess(t('{name} was {status}.', {
        name: updated.name,
        status: updated.isActive ? t('activated') : t('deactivated'),
      }))
    } catch (statusError) {
      setActionError(statusError.message || 'Account status could not be changed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <DirectorPageHeader
        title={t('Associations')}
        description={t('Manage association profiles and institution details.')}
        action={<Button onClick={openCreateForm}>{t('Add association')}</Button>}
      />

      {error && (
        <Alert
          variant="danger"
          title={t('Associations unavailable')}
          action={<Button size="sm" variant="outline" onClick={() => setReload((count) => count + 1)}>{t('Try again')}</Button>}
        >
          {t(error)}
        </Alert>
      )}
      {actionError && !formOpen && <Alert variant="danger" onClose={() => setActionError('')}>{t(actionError)}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')}>{t(success)}</Alert>}

      {loading ? (
        <Card role="status" className="text-sm text-slate-500">{t('Loading associations…')}</Card>
      ) : !error && associations.length === 0 ? (
        <Card><EmptyState title={t('No associations')} description={t('Add an association to begin managing it here.')} /></Card>
      ) : !error && (
        <Table
          aria-label={t('Association records')}
          scrollHint={t('Scroll horizontally to see more columns')}
        >
          <Table.Header>
            <Table.Row>
              <Table.Head>{t('Association')}</Table.Head>
              <Table.Head>{t('Status')}</Table.Head>
              <Table.Head align="right">{t('Actions')}</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {associations.map((association) => (
              <Table.Row key={association.id}>
                <Table.Cell>
                  <p className="font-semibold text-slate-900">{association.name}</p>
                  <p className="max-w-md text-xs leading-5 text-slate-500">{association.description || t('No description')}</p>
                </Table.Cell>
                <Table.Cell>
                  <Badge variant={association.isActive ? 'success' : 'outline'} size="sm">
                    {t(association.isActive ? 'Active' : 'Inactive')}
                  </Badge>
                </Table.Cell>
                <Table.Cell align="right">
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => openEditForm(association)}>{t('Edit')}</Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => handleToggleActive(association)}>
                      {t(association.isActive ? 'Deactivate' : 'Activate')}
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => setDeleteTarget(association)}>{t('Delete')}</Button>
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => !busy && setFormOpen(false)}
        title={t(editingAssociation ? 'Edit association' : 'Add association')}
        description={t('Keep the association’s public profile information accurate.')}
        size="lg"
        className="max-h-[calc(100vh-2rem)] overflow-hidden"
      >
        <form ref={formRef} noValidate className="max-h-[calc(100vh-10.5rem)] space-y-3 overflow-y-auto px-1" onSubmit={handleSaveAssociation}>
          <FormField label={t('Association name')} id="association-name" required error={fieldErrors.name}>
            <Input
              id="association-name"
              name="name"
              value={draft.name}
              onChange={(event) => {
                const name = event.target.value
                setDraft((current) => ({ ...current, name }))
                setFieldErrors((current) => ({ ...current, name: undefined }))
              }}
              maxLength={160}
              required
            />
          </FormField>
          {!editingAssociation && (
            <>
              <FormField label={t('Email')} id="association-email" required error={fieldErrors.email}>
                <Input
                  id="association-email"
                  name="email"
                  type="email"
                  value={draft.email}
                  onChange={(event) => {
                    const email = event.target.value
                    setDraft((current) => ({ ...current, email }))
                    setFieldErrors((current) => ({ ...current, email: undefined }))
                  }}
                  required
                />
              </FormField>
              <FormField label={t('Password')} id="association-password" required error={fieldErrors.password}>
                <Input
                  id="association-password"
                  name="password"
                  type="password"
                  value={draft.password}
                  onChange={(event) => {
                    const password = event.target.value
                    setDraft((current) => ({ ...current, password }))
                    setFieldErrors((current) => ({
                      ...current,
                      password: undefined,
                      confirmPassword: undefined,
                    }))
                  }}
                  required
                  autoComplete="new-password"
                />
              </FormField>
              <FormField label={t('Confirm password')} id="association-confirm-password" required error={fieldErrors.confirmPassword}>
                <Input
                  id="association-confirm-password"
                  name="confirmPassword"
                  type="password"
                  value={draft.confirmPassword}
                  onChange={(event) => {
                    const confirmPassword = event.target.value
                    setDraft((current) => ({ ...current, confirmPassword }))
                    setFieldErrors((current) => ({ ...current, confirmPassword: undefined }))
                  }}
                  required
                  autoComplete="new-password"
                />
              </FormField>
            </>
          )}
          <FormField label={t('Description')} id="association-description">
            <Textarea
              id="association-description"
              value={draft.description}
              onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
              rows={4}
            />
          </FormField>
          {editingAssociation && (
            <div className="space-y-3 rounded-xl border border-slate-200 p-4">
              <p className="text-sm font-semibold text-slate-900">{t('Reset association password')}</p>
              <FormField label={t('New password')} id="association-reset-password" error={fieldErrors.newPassword}>
                <Input
                  id="association-reset-password"
                  name="newPassword"
                  type="password"
                  value={passwordDraft.newPassword}
                  onChange={(event) => {
                    const newPassword = event.target.value
                    setPasswordDraft((current) => ({ ...current, newPassword }))
                    setFieldErrors((current) => ({
                      ...current,
                      newPassword: undefined,
                      confirmNewPassword: undefined,
                    }))
                  }}
                  autoComplete="new-password"
                />
              </FormField>
              <FormField label={t('Confirm new password')} id="association-reset-confirm-password" error={fieldErrors.confirmNewPassword}>
                <Input
                  id="association-reset-confirm-password"
                  name="confirmNewPassword"
                  type="password"
                  value={passwordDraft.confirmPassword}
                  onChange={(event) => {
                    const confirmPassword = event.target.value
                    setPasswordDraft((current) => ({ ...current, confirmPassword }))
                    setFieldErrors((current) => ({ ...current, confirmNewPassword: undefined }))
                  }}
                  autoComplete="new-password"
                />
              </FormField>
            </div>
          )}
          {actionError && <p role="alert" className="text-sm text-red-700">{t(actionError)}</p>}
          <div className="sticky bottom-[-1px] -mx-1 flex flex-col-reverse gap-2 border-t border-slate-100 bg-white px-1 pt-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" disabled={busy} onClick={() => setFormOpen(false)}>{t('Cancel')}</Button>
            <Button type="submit" isLoading={busy}>
              {t(editingAssociation ? 'Save changes' : 'Create association')}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteAssociation}
        title={t('Delete this association?')}
        message={deleteTarget
          ? t('Delete {name} and its linked account? Its posts, events, comments, reactions, and registrations will be permanently removed. Notifications remain as snapshots, but links to deleted content are disabled.', { name: deleteTarget.name })
          : ''}
        confirmText={t('Delete association')}
        cancelText={t('Cancel')}
      />
    </div>
  )
}

export default AssociationsPage
