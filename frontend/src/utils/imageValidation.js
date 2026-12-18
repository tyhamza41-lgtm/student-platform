const MIME_TYPES_BY_EXTENSION = Object.freeze({
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
})

const IMAGE_ERROR_MESSAGE = 'The selected image could not be processed. Choose another image.'
const CANCELLED_MESSAGE = 'Image validation was cancelled.'

export function getImageMimeType(fileName) {
  if (typeof fileName !== 'string') return null
  const extension = fileName.split('.').pop()?.toLowerCase()
  return extension ? MIME_TYPES_BY_EXTENSION[extension] || null : null
}

function readImagePrefix(file, signal) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    const cleanup = () => signal?.removeEventListener('abort', abort)
    const fail = (error) => {
      cleanup()
      reject(error)
    }
    const abort = () => reader.abort()

    if (signal?.aborted) {
      fail(new Error(CANCELLED_MESSAGE))
      return
    }

    reader.onload = () => {
      cleanup()
      if (reader.result instanceof ArrayBuffer) {
        resolve(new Uint8Array(reader.result))
      } else {
        reject(new Error('The selected image data could not be read.'))
      }
    }
    reader.onerror = () => fail(reader.error || new Error('The selected image data could not be read.'))
    reader.onabort = () => fail(new Error(CANCELLED_MESSAGE))
    signal?.addEventListener('abort', abort, { once: true })

    try {
      reader.readAsArrayBuffer(file.slice(0, 12))
    } catch (error) {
      fail(error)
    }
  })
}

function identifyImageMimeType(bytes) {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png'
  }

  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg'
  }

  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp'
  }

  return null
}

function decodeImageWithElement(blob, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error(CANCELLED_MESSAGE))
      return
    }

    const image = new Image()
    let objectUrl
    try {
      objectUrl = URL.createObjectURL(blob)
    } catch (createError) {
      reject(new Error('The image could not be decoded.', { cause: createError }))
      return
    }
    let settled = false
    const timeoutMs =
      typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes('jsdom')
        ? 100
        : 10_000
    const timeoutId = setTimeout(() => {
      finish(reject, new Error('The image could not be decoded.'))
    }, timeoutMs)

    const finish = (callback, value) => {
      if (settled) return
      settled = true
      clearTimeout(timeoutId)
      image.onload = null
      image.onerror = null
      signal?.removeEventListener('abort', handleAbort)
      if (typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(objectUrl)
      }
      callback(value)
    }
    const handleAbort = () => {
      image.src = ''
      finish(reject, new Error(CANCELLED_MESSAGE))
    }

    image.onload = () => {
      if (image.naturalWidth > 0 && image.naturalHeight > 0) {
        finish(resolve)
      } else {
        finish(reject, new Error('The image could not be decoded.'))
      }
    }
    image.onerror = () => finish(reject, new Error('The image could not be decoded.'))
    signal?.addEventListener('abort', handleAbort, { once: true })
    image.src = objectUrl
  })
}

function createValidationError(t, cause) {
  const message = typeof t === 'function' ? t(IMAGE_ERROR_MESSAGE) : IMAGE_ERROR_MESSAGE
  return cause ? new Error(message, { cause }) : new Error(message)
}

export async function validateImageContent(file, t, { signal } = {}) {
  if (signal?.aborted) {
    throw new Error(CANCELLED_MESSAGE)
  }

  const expectedMimeType = getImageMimeType(file?.name)
  if (!expectedMimeType) {
    throw createValidationError(t)
  }

  let prefix
  try {
    prefix = await readImagePrefix(file, signal)
  } catch (error) {
    if (signal?.aborted) throw error
    throw createValidationError(t, error)
  }

  if (signal?.aborted) {
    throw new Error(CANCELLED_MESSAGE)
  }

  const actualMimeType = identifyImageMimeType(prefix)
  if (actualMimeType !== expectedMimeType) {
    throw createValidationError(t)
  }

  const normalizedBlob = file.slice(0, file.size, actualMimeType)
  if (typeof createImageBitmap === 'function') {
    let bitmap
    try {
      bitmap = await createImageBitmap(normalizedBlob)
      if (signal?.aborted) throw new Error(CANCELLED_MESSAGE)
      if (bitmap.width <= 0 || bitmap.height <= 0) {
        throw new Error('The image could not be decoded.')
      }
      return actualMimeType
    } catch (decodeError) {
      if (signal?.aborted) throw decodeError
    } finally {
      bitmap?.close?.()
    }
  }

  try {
    await decodeImageWithElement(normalizedBlob, signal)
    return actualMimeType
  } catch (decodeError) {
    if (signal?.aborted) throw decodeError
    throw createValidationError(t, decodeError)
  }
}
