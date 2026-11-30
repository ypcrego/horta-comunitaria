export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const MAX_IMAGE_DIMENSION = 1280

export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith('image/')) {
    return 'Selecione um arquivo de imagem.'
  }
  if (file.size === 0) {
    return 'Selecione uma imagem válida.'
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'A imagem deve ter no máximo 5 MB.'
  }
  return null
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Não foi possível ler a imagem.'))
      }
    }
    reader.onerror = () => reject(reader.error ?? new Error('Não foi possível ler a imagem.'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Não foi possível carregar a imagem.'))
    image.src = src
  })
}

export async function imageFileToDataUrl(file: File): Promise<string> {
  const rawDataUrl = await readFileAsDataUrl(file)

  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return rawDataUrl
  }

  try {
    const image = await loadImage(rawDataUrl)
    const largestSide = Math.max(image.naturalWidth, image.naturalHeight)
    const scale = Math.min(1, MAX_IMAGE_DIMENSION / largestSide)

    if (!Number.isFinite(scale) || scale >= 1) {
      return rawDataUrl
    }

    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.naturalWidth * scale)
    canvas.height = Math.round(image.naturalHeight * scale)

    const context = canvas.getContext('2d')
    if (!context) return rawDataUrl

    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.82)
  } catch {
    return rawDataUrl
  }
}
