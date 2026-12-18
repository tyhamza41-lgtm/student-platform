import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Alert, Button, Card, FileUpload, FormField, Input, Textarea } from '../../../components/ui'
import { ROUTES } from '../../../constants/routes'
import { USER_ROLES } from '../../../constants/roles'
import { useAuth } from '../../../context/AuthContext'
import { useTranslation } from '../../../context/PreferencesContext'
import { getImageMimeType, validateImageContent } from '../../../utils/imageValidation'
import * as eventsService from '../events.service'

const MAX_IMAGE_SIZE = 2 * 1024 * 1024
const INVALID_MAX_PARTICIPANTS = 'Maximum participants must be a positive whole number.'
const CAPACITY_BELOW_REGISTRATIONS = 'Maximum participants cannot be below the current registration count.'

function readImage(file, signal) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    const mimeType = getImageMimeType(file.name)
    const cleanup = () => signal?.removeEventListener('abort', handleAbort)
    const handleAbort = () => reader.abort()

    reader.onload = () => {
      cleanup()
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('The selected image could not be read. Choose another image.'))
      }
    }
    reader.onerror = () => {
      cleanup()
      reject(new Error('The selected image could not be read. Choose another image.'))
    }
    reader.onabort = () => {
      cleanup()
      reject(new Error('The selected image could not be read. Choose another image.'))
    }

    if (signal?.aborted) {
      reject(new Error('The selected image could not be read. Choose another image.'))
      return
    }
    signal?.addEventListener('abort', handleAbort, { once: true })
    if (!mimeType) {
      reject(new Error('The selected image could not be processed. Choose another image.'))
      return
    }
    reader.readAsDataURL(file.slice(0, file.size, mimeType))
  })
}

function getLocalDateTimeMinimum() {
  const date = new Date(Date.now() + 60_000)
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

function EventFormPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { currentUser } = useAuth()
  const t = useTranslation()
  const isEditing = Boolean(eventId)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState('')
  const [location, setLocation] = useState('')
  const [maxParticipants, setMaxParticipants] = useState('')
  const [imageUrl, setImageUrl] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [imageReadError, setImageReadError] = useState('')
  const [imageBusy, setImageBusy] = useState(false)
  const [imageUploadKey, setImageUploadKey] = useState(0)
  const maxParticipantsInputRef = useRef(null)
  const imageBusyRef = useRef(false)
  const imageValidationPendingRef = useRef(false)
  const imageReadPendingRef = useRef(false)
  const imageReadRequestRef = useRef(0)
  const imageReadControllerRef = useRef(null)
  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [maxParticipantsError, setMaxParticipantsError] = useState('')
  const [permissionDenied, setPermissionDenied] = useState(false)
  const associationId = currentUser?.associationId || currentUser?.id

  useEffect(() => {
    if (!isEditing) return undefined
    let active = true

    async function loadEvent() {
      try {
        const event = await eventsService.getById(eventId)
        if (!active) return
        if (!event) {
          setPermissionDenied(false)
          setLoadError('This event could not be found.')
          return
        }
        if (
          currentUser?.role !== USER_ROLES.ASSOCIATION ||
          event.ownerType !== USER_ROLES.ASSOCIATION ||
          event.ownerId !== associationId
        ) {
          setPermissionDenied(true)
          setLoadError('You can only edit events published by your association.')
          return
        }
        setLoadError('')
        setPermissionDenied(false)
        setSubmitError('')
        setMaxParticipantsError('')
        setTitle(event.title)
        setDescription(event.description)
        setDate(event.date.slice(0, 16))
        setLocation(event.location)
        setMaxParticipants(event.maxParticipants ? String(event.maxParticipants) : '')
        setImageUrl(event.imageUrl || null)
        setImagePreview(event.imageUrl || '')
      } catch (loadError) {
        if (active) {
          setPermissionDenied(false)
          setLoadError(loadError.message || 'This event could not be loaded.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    loadEvent()
    return () => { active = false }
  }, [associationId, currentUser?.role, eventId, isEditing])

  useEffect(() => () => {
    imageReadRequestRef.current += 1
    imageReadControllerRef.current?.abort()
  }, [])

  function updateImageBusy() {
    imageBusyRef.current = imageValidationPendingRef.current || imageReadPendingRef.current
    setImageBusy(imageBusyRef.current)
  }

  function handleImageValidationState(isValidating) {
    imageValidationPendingRef.current = isValidating
    if (isValidating) {
      imageReadRequestRef.current += 1
      imageReadControllerRef.current?.abort()
      imageReadControllerRef.current = null
      imageReadPendingRef.current = false
      setImageFile(null)
      setImagePreview('')
      setImageReadError('')
    }
    updateImageBusy()
  }

  function handleImageChange(files) {
    const file = files[0] || null
    setSubmitError('')
    setImageReadError('')
    if (!file) {
      imageReadRequestRef.current += 1
      imageReadControllerRef.current?.abort()
      imageReadControllerRef.current = null
      imageReadPendingRef.current = false
      setImageFile(null)
      setImagePreview(imageUrl || '')
      updateImageBusy()
      return
    }

    const requestId = ++imageReadRequestRef.current
    imageReadControllerRef.current?.abort()
    const controller = new AbortController()
    imageReadControllerRef.current = controller
    imageReadPendingRef.current = true
    setImageFile(file)
    setImagePreview('')
    updateImageBusy()

    readImage(file, controller.signal).then((preview) => {
      if (requestId !== imageReadRequestRef.current) return
      setImagePreview(preview)
    }).catch((readError) => {
      if (requestId !== imageReadRequestRef.current) return
      setImageFile(null)
      setImagePreview('')
      setImageReadError(t(readError.message || 'The selected image could not be read. Choose another image.'))
    }).finally(() => {
      if (requestId !== imageReadRequestRef.current) return
      imageReadPendingRef.current = false
      imageReadControllerRef.current = null
      updateImageBusy()
    })
  }

  function handleRemoveImage() {
    imageReadRequestRef.current += 1
    imageReadControllerRef.current?.abort()
    imageReadControllerRef.current = null
    imageReadPendingRef.current = false
    setImageReadError('')
    setImageFile(null)
    setImageUrl(null)
    setImagePreview('')
    updateImageBusy()
    setImageUploadKey((key) => key + 1)
  }

  function handleReplaceImage() {
    setImagePreview('')
  }

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault()
    setSubmitError('')
    if (imageBusyRef.current) {
      setSubmitError('Wait for image validation to finish.')
      return
    }
    if (!title.trim() || !description.trim() || !date || !location.trim()) {
      setSubmitError('Complete the title, description, date and time, and location fields.')
      return
    }
    if (Number.isNaN(new Date(date).getTime()) || new Date(date).getTime() <= Date.now()) {
      setSubmitError('Choose a valid date and time in the future.')
      return
    }
    if (
      maxParticipants.trim() &&
      (!Number.isInteger(Number(maxParticipants)) || Number(maxParticipants) < 1)
    ) {
      setMaxParticipantsError(INVALID_MAX_PARTICIPANTS)
      maxParticipantsInputRef.current?.focus()
      return
    }
    if (currentUser?.role !== USER_ROLES.ASSOCIATION || currentUser.isActive === false) {
      setSubmitError('Only an active Association account can manage events.')
      return
    }

    setSaving(true)
    try {
      const nextImageUrl = imageFile ? imagePreview : imageUrl
      const data = {
        title: title.trim(),
        description: description.trim(),
        date,
        location: location.trim(),
        maxParticipants: maxParticipants.trim() ? Number(maxParticipants) : null,
        imageUrl: nextImageUrl || null,
      }
      const savedEvent = isEditing
        ? await eventsService.update(eventId, data, currentUser.id)
        : await eventsService.create(data, currentUser.id)
      navigate(ROUTES.EVENT_DETAILS(savedEvent.id), {
        replace: true,
        state: { successMessage: isEditing ? 'Your event has been updated.' : 'Your event has been published.' },
      })
    } catch (saveError) {
      if (
        (saveError.code === 'VALIDATION_ERROR' && saveError.message === INVALID_MAX_PARTICIPANTS) ||
        (saveError.code === 'CONFLICT' && saveError.message === CAPACITY_BELOW_REGISTRATIONS)
      ) {
        setMaxParticipantsError(saveError.message)
        maxParticipantsInputRef.current?.focus()
      } else {
        setSubmitError(saveError.message || 'Your event could not be saved.')
      }
    } finally {
      setSaving(false)
    }
  }

  if (currentUser?.role !== USER_ROLES.ASSOCIATION) {
    return (
      <div className="mx-auto max-w-3xl">
        <Alert variant="danger" title={t('Event management unavailable')}>
          {t('Only Association accounts can create or edit events.')}
        </Alert>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-600">{t('Association events')}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
          {t(isEditing ? 'Edit Event' : 'Create Event')}
        </h1>
        <p className="mt-1 text-sm leading-6 text-slate-500">
          {t(isEditing ? 'Update the details for your campus event.' : 'Publish an activity for the campus community.')}
        </p>
      </header>

      {loading ? (
        <Card role="status" className="text-sm text-slate-500">{t('Loading event…')}</Card>
      ) : permissionDenied ? (
        <Alert variant="danger" title={t('Event unavailable')}>{t(loadError)}</Alert>
      ) : loadError ? (
        <Alert variant="danger" title={t('Event unavailable')}>{t(loadError)}</Alert>
      ) : (
        <Card padding="lg">
          {submitError && <Alert variant="danger" className="mb-5">{t(submitError)}</Alert>}
          <form onSubmit={handleSubmit} className="space-y-5" noValidate aria-busy={imageBusy}>
            <FormField label={t('Event title')} required>
              <Input
                name="title"
                maxLength={180}
                value={title}
                onChange={(inputEvent) => setTitle(inputEvent.target.value)}
                placeholder={t('Give your event a clear title')}
                required
              />
            </FormField>
            <FormField label={t('Description')} required helperText={`${description.length}/5000 ${t('characters')}`}>
              <Textarea
                name="description"
                rows={6}
                maxLength={5000}
                value={description}
                onChange={(inputEvent) => setDescription(inputEvent.target.value)}
                placeholder={t('What should participants know?')}
                required
              />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label={t('Date and time')} required>
                <Input
                  type="datetime-local"
                  name="date"
                  min={getLocalDateTimeMinimum()}
                  value={date}
                  onChange={(inputEvent) => setDate(inputEvent.target.value)}
                  required
                />
              </FormField>
              <FormField label={t('Location')} required>
                <Input
                  name="location"
                  maxLength={240}
                  value={location}
                  onChange={(inputEvent) => setLocation(inputEvent.target.value)}
                  placeholder={t('Building, room, or meeting point')}
                  required
                />
              </FormField>
            </div>
            <FormField
              label={t('Maximum participants (optional)')}
              helperText={t('Leave blank for no limit.')}
              error={maxParticipantsError ? t(maxParticipantsError) : undefined}
            >
              <Input
                ref={maxParticipantsInputRef}
                type="number"
                name="maxParticipants"
                min="1"
                step="1"
                value={maxParticipants}
                onChange={(inputEvent) => {
                  setMaxParticipants(inputEvent.target.value)
                  setMaxParticipantsError('')
                }}
              />
            </FormField>
            {!imagePreview && (
              <FileUpload
                key={imageUploadKey}
                label={t('Event image (optional)')}
                accept=".jpg,.jpeg,.png,.webp"
                maxSize={MAX_IMAGE_SIZE}
                files={imageFile ? [imageFile] : []}
                onChange={handleImageChange}
                validateFile={(file, options) => validateImageContent(file, t, options)}
                onValidationStateChange={handleImageValidationState}
                error={imageReadError}
                helperText={t('PNG, JPG, or WebP up to 2 MB.')}
              />
            )}
            {imagePreview && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-700">{t('Image preview')}</p>
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt={t('Preview of the event')}
                    className="max-h-80 w-full rounded-xl border border-slate-200 object-contain"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label={t('Remove selected image')}
                    onClick={handleRemoveImage}
                    className="absolute end-2 top-2 bg-white/95 shadow"
                  >
                    X
                  </Button>
                </div>
                {isEditing && imageUrl && !imageFile && (
                  <Button type="button" size="sm" variant="outline" onClick={handleReplaceImage}>
                    {t('Replace image')}
                  </Button>
                )}
              </div>
            )}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
              <Link
                to={ROUTES.ASSOCIATION.MY_EVENTS}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                {t('Cancel')}
              </Link>
              <Button type="submit" isLoading={saving} disabled={imageBusy}>
                {t(isEditing ? 'Save changes' : 'Publish event')}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  )
}

export default EventFormPage
