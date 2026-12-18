import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PreferencesProvider, PREFERENCES_STORAGE_KEY, useTranslation } from '../../context/PreferencesContext'
import FileUpload from './FileUpload'
import { validateImageContent } from '../../utils/imageValidation'

beforeEach(() => {
  localStorage.clear()
})

describe('FileUpload localization', () => {
  it.each([
    ['en', 'Click to upload', 'ltr'],
    ['fr', 'Cliquez pour sélectionner un fichier', 'ltr'],
    ['ar', 'انقر لاختيار ملف', 'rtl'],
  ])('shows the upload instructions in %s', (language, instructions, direction) => {
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify({ language, theme: 'light' }))

    render(
      <PreferencesProvider>
        <FileUpload label="Attachment" />
      </PreferencesProvider>,
    )

    expect(screen.getByLabelText('Attachment')).toBeInTheDocument()
    expect(screen.getByText(instructions)).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('lang', language)
    expect(document.documentElement).toHaveAttribute('dir', direction)
  })
})

describe('FileUpload validation', () => {
  it('uses the native file input as the single keyboard stop', async () => {
    const user = userEvent.setup()
    render(
      <PreferencesProvider>
        <FileUpload label="Attachment" accept=".png" onChange={vi.fn()} />
      </PreferencesProvider>,
    )

    const input = screen.getByLabelText('Attachment')
    await user.tab()
    expect(input).toHaveFocus()
    await user.tab()
    expect(input).not.toHaveFocus()
    expect(document.activeElement).toBe(document.body)
  })

  it('associates validation errors accessibly and focuses the file input', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const validateFile = vi.fn().mockRejectedValue(new Error('The image could not be decoded.'))

    render(
      <PreferencesProvider>
        <FileUpload
          label="Event image"
          helperText="PNG, JPG, or WebP."
          accept=".png"
          validateFile={validateFile}
          onChange={onChange}
        />
      </PreferencesProvider>,
    )

    const input = screen.getByLabelText('Event image')
    await user.upload(input, new File(['not an image'], 'malformed.png', { type: 'image/png' }))

    const error = await screen.findByRole('alert')
    expect(error).toHaveTextContent('The image could not be decoded.')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input.getAttribute('aria-describedby').split(' ')).toContain(error.id)
    expect(document.getElementById(error.id)).toBe(error)
    expect(input).toHaveFocus()
    expect(onChange).not.toHaveBeenCalled()
  })

  it.each([
    ['fr', 'Impossible de traiter l’image sélectionnée. Choisissez-en une autre.'],
    ['ar', 'تعذّرت معالجة الصورة المحددة. اختر صورة أخرى.'],
  ])('localizes rejected image content in %s', async (language, message) => {
    const user = userEvent.setup()
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify({ language, theme: 'light' }))

    function ValidatingUpload() {
      const t = useTranslation()
      return (
        <FileUpload
          label="Post image"
          accept=".png"
          validateFile={(file, options) => validateImageContent(file, t, options)}
        />
      )
    }

    render(
      <PreferencesProvider>
        <ValidatingUpload />
      </PreferencesProvider>,
    )

    await user.upload(
      screen.getByLabelText('Post image'),
      new File(['not a PNG'], 'malformed.png', { type: 'image/png' }),
    )
    expect(await screen.findByRole('alert')).toHaveTextContent(message)
  })

  it('clears its invalid state when a later file passes validation', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const validateFile = vi.fn()
      .mockRejectedValueOnce(new Error('The image could not be decoded.'))
      .mockResolvedValueOnce()

    render(
      <PreferencesProvider>
        <FileUpload label="Event image" accept=".png" validateFile={validateFile} onChange={onChange} />
      </PreferencesProvider>,
    )

    const input = screen.getByLabelText('Event image')
    await user.upload(input, new File(['bad'], 'bad.png', { type: 'image/png' }))
    await screen.findByRole('alert')

    const validFile = new File(['valid'], 'valid.png', { type: 'image/png' })
    await user.upload(input, validFile)

    await waitFor(() => expect(onChange).toHaveBeenCalledWith([validFile]))
    expect(input).not.toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('does not apply an outdated asynchronous validation result', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const signals = []
    let finishFirstValidation
    const validateFile = vi.fn((file, { signal }) => {
      signals.push(signal)
      return file.name === 'first.png'
        ? new Promise((resolve) => { finishFirstValidation = resolve })
        : Promise.resolve()
    })

    const view = render(
      <PreferencesProvider>
        <FileUpload label="Event image" accept=".png" validateFile={validateFile} onChange={onChange} />
      </PreferencesProvider>,
    )

    const input = screen.getByLabelText('Event image')
    const firstFile = new File(['first'], 'first.png', { type: 'image/png' })
    const secondFile = new File(['second'], 'second.png', { type: 'image/png' })

    await user.upload(input, firstFile)
    await user.upload(input, secondFile)
    expect(signals[0].aborted).toBe(true)
    await waitFor(() => expect(onChange).toHaveBeenCalledWith([secondFile]))
    finishFirstValidation()
    await waitFor(() => expect(validateFile).toHaveBeenCalledTimes(2))
    expect(onChange).toHaveBeenCalledTimes(1)

    view.unmount()
    expect(signals[1].aborted).toBe(true)
  })

  it('accepts a file at the configured size boundary and rejects one byte over', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const maxSize = 2 * 1024 * 1024
    const { rerender } = render(
      <PreferencesProvider>
        <FileUpload label="Attachment" accept=".bin" maxSize={maxSize} onChange={onChange} />
      </PreferencesProvider>,
    )

    const input = screen.getByLabelText('Attachment')
    const boundaryFile = new File([new Uint8Array(maxSize)], 'boundary.bin', { type: 'application/octet-stream' })
    await user.upload(input, boundaryFile)
    await waitFor(() => expect(onChange).toHaveBeenCalledWith([boundaryFile]))

    rerender(
      <PreferencesProvider>
        <FileUpload label="Attachment" accept=".bin" maxSize={maxSize} onChange={onChange} />
      </PreferencesProvider>,
    )
    const oversizedFile = new File([new Uint8Array(maxSize + 1)], 'oversized.bin', { type: 'application/octet-stream' })
    await user.upload(screen.getByLabelText('Attachment'), oversizedFile)
    expect(await screen.findByRole('alert')).toHaveTextContent('exceeds the maximum allowed size')
    expect(screen.getByLabelText('Attachment')).toHaveAttribute('aria-invalid', 'true')
  })

  it('rejects a file with an unsupported extension accessibly', async () => {
    const onChange = vi.fn()
    const validateFile = vi.fn()
    render(
      <PreferencesProvider>
        <FileUpload
          label="Event image"
          accept=".jpg,.jpeg,.png,.webp"
          validateFile={validateFile}
          onChange={onChange}
        />
      </PreferencesProvider>,
    )

    const input = screen.getByLabelText('Event image')
    fireEvent.change(input, {
      target: {
        files: [new File(['gif data'], 'unsupported.gif', { type: 'image/gif' })],
      },
    })

    const error = await screen.findByRole('alert')
    expect(error).toHaveTextContent('is not an accepted format')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input.getAttribute('aria-describedby').split(' ')).toContain(error.id)
    expect(validateFile).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
  })

  it.each([
    ['fr', 'Impossible de traiter l’image sélectionnée. Choisissez-en une autre.'],
    ['ar', 'تعذّرت معالجة الصورة المحددة. اختر صورة أخرى.'],
  ])('announces image validation errors in %s', async (language, message) => {
    const user = userEvent.setup()
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify({ language, theme: 'light' }))

    function LocalizedUpload() {
      const t = useTranslation()
      return (
        <FileUpload
          label="Event image"
          accept=".png"
          validateFile={async () => { throw new Error(t('The selected image could not be processed. Choose another image.')) }}
        />
      )
    }

    render(
      <PreferencesProvider>
        <LocalizedUpload />
      </PreferencesProvider>,
    )

    await user.upload(
      screen.getByLabelText('Event image'),
      new File(['bad'], 'malformed.png', { type: 'image/png' }),
    )
    expect(await screen.findByRole('alert')).toHaveTextContent(message)
  })
})
