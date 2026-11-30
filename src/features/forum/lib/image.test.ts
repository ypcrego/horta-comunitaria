import { afterEach, describe, expect, it, vi } from 'vitest'
import { MAX_IMAGE_BYTES, imageFileToDataUrl, validateImageFile } from './image'

class MockImage {
  naturalWidth = 10
  naturalHeight = 10
  onload: (() => void) | null = null
  onerror: (() => void) | null = null

  set src(_value: string) {
    this.onload?.()
  }
}

describe('processamento de imagens do fórum', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('aceita uma imagem válida', () => {
    const file = new File(['conteudo'], 'foto.png', { type: 'image/png' })

    expect(validateImageFile(file)).toBeNull()
  })

  it('rejeita arquivos que não são imagens', () => {
    const file = new File(['conteudo'], 'documento.pdf', { type: 'application/pdf' })

    expect(validateImageFile(file)).toBe('Selecione um arquivo de imagem.')
  })

  it('rejeita imagens vazias', () => {
    const file = new File([], 'vazia.png', { type: 'image/png' })

    expect(validateImageFile(file)).toBe('Selecione uma imagem válida.')
  })

  it('rejeita imagens acima do limite', () => {
    const file = new File([new Uint8Array(MAX_IMAGE_BYTES + 1)], 'grande.png', {
      type: 'image/png',
    })

    expect(validateImageFile(file)).toBe('A imagem deve ter no máximo 5 MB.')
  })

  it('converte um arquivo de imagem em data URL', async () => {
    vi.stubGlobal('Image', MockImage)
    const file = new File(['conteudo'], 'foto.png', { type: 'image/png' })

    const dataUrl = await imageFileToDataUrl(file)

    expect(dataUrl.startsWith('data:image/png;base64,')).toBe(true)
  })
})
