/**
 * Reduz uma foto para no máximo `larguraMax` px de largura, mantendo a proporção (sem recorte).
 * Fotos de celular costumam passar do limite de envio; reduzidas, ficam com algumas centenas de KB.
 * Se o navegador não conseguir abrir o arquivo (ex.: HEIC fora do Safari), devolve o original.
 */
export async function reduzirImagem(arquivo: File, larguraMax = 1600, qualidade = 0.85): Promise<File> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(arquivo)
  } catch {
    return arquivo
  }
  const escala = Math.min(1, larguraMax / bitmap.width)
  // Já pequena e leve: envia como veio, sem perder qualidade.
  if (escala === 1 && arquivo.size <= 1024 * 1024) {
    bitmap.close()
    return arquivo
  }
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * escala)
  canvas.height = Math.round(bitmap.height * escala)
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', qualidade))
  if (!blob) return arquivo
  // Navegadores sem codificador WebP (Safari) devolvem PNG: usa o tipo real.
  const tipo = blob.type || 'image/webp'
  const nome = arquivo.name.replace(/\.[^.]+$/, '') + '.' + (tipo.split('/')[1] ?? 'webp').replace('jpeg', 'jpg')
  return new File([blob], nome, { type: tipo })
}
