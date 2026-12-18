import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Alert, Button, Card, FileUpload, FormField, Textarea } from '../../../components/ui'
import { ROUTES } from '../../../constants/routes'
import { USER_ROLES } from '../../../constants/roles'
import { useAuth } from '../../../context/AuthContext'
import { isRepresentative } from '../../../constants/navigation'
import { useTranslation } from '../../../context/PreferencesContext'
import { getImageMimeType, validateImageContent } from '../../../utils/imageValidation'
import * as postsService from '../posts.service'
import { canCreatePost, canEditPost } from '../postPermissions'

const MAX_IMAGE_SIZE = 2 * 1024 * 1024

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    const mimeType = getImageMimeType(file.name)
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('The selected image could not be read.'))
      }
    }
    reader.onerror = () => reject(new Error('The selected image could not be read.'))
    if (!mimeType) {
      reject(new Error('The selected image could not be processed. Choose another image.'))
      return
    }
    reader.readAsDataURL(file.slice(0, file.size, mimeType))
  })
}

function PostFormPage() {
  const { postId } = useParams()
  const navigate = useNavigate()
  const { currentUser } = useAuth()
  const t = useTranslation()
  const isEditing = Boolean(postId)
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [isReplacingImage, setIsReplacingImage] = useState(false)
  const [imageBusy, setImageBusy] = useState(false)
  const [imageReading, setImageReading] = useState(false)
  const imageBusyRef = useRef(false)
  const imageValidationPendingRef = useRef(false)
  const imageReadPendingRef = useRef(false)
  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEditing) return undefined
    let active = true
    async function loadPost() {
      try {
        const post = await postsService.getById(postId)
        if (!active) return
        if (!post) {
          setError('This post could not be found.')
        } else if (!canEditPost(post, currentUser)) {
          setError('You do not have permission to edit this post.')
        } else {
          setContent(post.content)
          setImageUrl(post.imageUrl || null)
          setImagePreview(post.imageUrl || '')
        }
      } catch (loadError) {
        if (active) setError(loadError.message || 'This post could not be loaded.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadPost()
    return () => { active = false }
  }, [currentUser, isEditing, postId])

  function updateImageBusy() {
    imageBusyRef.current = imageValidationPendingRef.current || imageReadPendingRef.current
    setImageBusy(imageBusyRef.current)
    setImageReading(imageReadPendingRef.current)
  }

  function handleImageValidationState(isValidating) {
    imageValidationPendingRef.current = isValidating
    updateImageBusy()
  }

  async function handleImageChange(files) {
    const file = files[0] || null
    if (!file) {
      return
    }

    setError('')
    imageReadPendingRef.current = true
    updateImageBusy()
    try {
      const preview = await readImage(file)
      setImageFile(file)
      setImagePreview(preview)
      setIsReplacingImage(false)
    } catch (readError) {
      setError(readError.message)
    } finally {
      imageReadPendingRef.current = false
      updateImageBusy()
    }
  }

  function handleRemoveImage() {
    setImageFile(null)
    setImageUrl(null)
    setImagePreview('')
    setIsReplacingImage(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (imageBusyRef.current) {
      setError('Wait for image validation to finish.')
      return
    }
    if (!content.trim()) {
      setError('Write something before publishing your post.')
      return
    }
    if (content.length > 5000) {
      setError('Post content must be 5,000 characters or fewer.')
      return
    }
    if (!currentUser || (isEditing ? !canEditPost({ authorId: currentUser.id }, currentUser) : !canCreatePost(currentUser))) {
      setError('You do not have permission to publish posts.')
      return
    }

    setSaving(true)
    try {
      const nextImageUrl = imageFile ? await readImage(imageFile) : imageUrl
      const data = { content: content.trim(), imageUrl: nextImageUrl || null }
      if (isEditing) {
        const updated = await postsService.update(postId, data, currentUser.id)
        navigate(ROUTES.POSTS.DETAIL(updated.id), {
          replace: true,
          state: { successMessage: 'Your post has been updated.' },
        })
        return
      }

      if (currentUser.role === USER_ROLES.STUDENT && isRepresentative(currentUser)) {
        data.classId = currentUser.classId
      }
      const created = await postsService.create(data, currentUser.id)
      navigate(ROUTES.POSTS.DETAIL(created.id), {
        replace: true,
        state: { successMessage: 'Your post has been published.' },
      })
    } catch (submitError) {
      setError(submitError.message || 'Your post could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  const canCreate = canCreatePost(currentUser)
  const canEdit = isEditing && !loading && !error
  const canSubmit = isEditing ? canEdit : canCreate

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-600">
          {t(isEditing ? 'Post management' : 'Campus community')}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
          {t(isEditing ? 'Edit Post' : 'Create Post')}
        </h1>
        <p className="mt-1 text-sm leading-6 text-slate-500">
          {t(isEditing ? 'Update your announcement and attachment.' : 'Share an update with your campus community.')}
        </p>
      </header>

      {loading ? (
        <Card role="status" className="text-sm text-slate-500">{t('Loading post…')}</Card>
      ) : error && isEditing && !canEdit ? (
        <Alert variant="danger" title={t('Post unavailable')}>{t(error)}</Alert>
      ) : !isEditing && !canCreate ? (
        <Alert variant="danger" title={t('Post creation unavailable')}>
          {t('Your account does not have permission to create posts.')}
        </Alert>
      ) : (
        <Card padding="lg">
          {error && <Alert variant="danger" className="mb-5">{t(error)}</Alert>}
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <FormField
              label={t('Post content')}
              required
              helperText={`${content.length}/5000 ${t('characters')}`}
              id="post-content"
            >
              <Textarea
                id="post-content"
                name="content"
                rows={7}
                maxLength={5000}
                placeholder={t('What would you like to share?')}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                aria-required="true"
              />
            </FormField>

            {(!imagePreview || isReplacingImage) && (
              <FileUpload
                label={t('Image attachment (optional)')}
                accept=".jpg,.jpeg,.png,.webp"
                maxSize={MAX_IMAGE_SIZE}
                files={[]}
                onChange={handleImageChange}
                validateFile={(file, options) => validateImageContent(file, t, options)}
                onValidationStateChange={handleImageValidationState}
                disabled={imageReading}
                helperText={t('PNG, JPG, or WebP up to 2 MB.')}
              />
            )}

            {imagePreview && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-700">{t('Image preview')}</p>
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt={t('Preview of the post attachment')}
                    className="max-h-80 w-full rounded-xl border border-slate-200 object-contain"
                  />
                  <button
                    type="button"
                    aria-label={t('Remove selected image')}
                    disabled={imageBusy}
                    onClick={handleRemoveImage}
                    className="absolute end-2 top-2 inline-flex size-8 items-center justify-center rounded-full bg-white text-lg font-bold text-slate-700 shadow hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={imageBusy}
                  onClick={() => setIsReplacingImage((replacing) => !replacing)}
                >
                  {t(isReplacingImage ? 'Cancel' : 'Replace image')}
                </Button>
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
              <Link
                to={isEditing ? ROUTES.POSTS.DETAIL(postId) : ROUTES.FEED}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                {t('Cancel')}
              </Link>
              <Button type="submit" isLoading={saving} disabled={!canSubmit || imageBusy}>
                {t(isEditing ? 'Save changes' : 'Publish post')}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  )
}

export default PostFormPage
