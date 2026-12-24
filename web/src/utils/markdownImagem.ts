const umaLinha = (s: string) => s.replace(/\s+/g, ' ').trim()

/**
 * Imagem no formato dos textos do site: `![descrição](url)` e, abaixo, `**Fonte:** …`.
 * Quem escreve "Legenda: …" ou "Fonte: …" tem o próprio rótulo aproveitado.
 */
export function imagemMarkdown(url: string, descricao: string, fonte = '') {
  // Colchetes, barras invertidas e quebras de linha na descrição (e parênteses na URL) quebrariam o Markdown.
  const alt = umaLinha(descricao.replace(/[[\]\\]/g, ' '))
  const imagem = `![${alt}](${url.replace(/\(/g, '%28').replace(/\)/g, '%29')})`
  const [, rotulo, resto] = umaLinha(fonte).match(/^(?:(fonte|legenda)\s*:)?\s*(.*)$/i)!
  if (!resto) return imagem
  return `${imagem}\n\n**${rotulo?.toLowerCase() === 'legenda' ? 'Legenda' : 'Fonte'}:** ${resto}`
}

/** Coloca um bloco na posição do cursor, separado do resto por linhas em branco; devolve também o novo cursor. */
export function inserirBloco(texto: string, posicao: number, bloco: string) {
  const antes = texto.slice(0, posicao).trimEnd()
  // Só tira linhas vazias e o espaço entre palavras: o recuo de uma lista na linha seguinte fica.
  const depois = texto.slice(posicao).replace(/^(?:[ \t]*\n)+|^ (?=\S)/, '').trimEnd()
  const inicio = (antes && `${antes}\n\n`) + bloco
  return { texto: depois ? `${inicio}\n\n${depois}` : inicio, cursor: inicio.length }
}
