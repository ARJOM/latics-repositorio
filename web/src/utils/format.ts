const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

/** Texto corrido a partir de Markdown, para resumos e meta description (sem imagens e suas fontes, links ou marcações). */
export function textoPlano(markdown = ''): string {
  return markdown
    .split('\n')
    .filter((linha) => !/^\s*#/.test(linha)) // títulos não entram no resumo
    .map((linha) =>
      linha
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/^\s*([-+*]|\d+\.)\s+/, '')
        .replace(/[>*_`~|]+/g, '')
        .trim(),
    )
    .filter(Boolean)
    // "Fonte: …" e "Legenda: …" pertencem a uma imagem, que não aparece aqui.
    .filter((linha) => !/^\(?\s*(fonte|legenda)\s*:/i.test(linha))
    // Cada linha (parágrafo ou item de lista) vira uma frase.
    .map((linha) => (/[.!?:;…]$/.test(linha) ? linha : linha + '.'))
    .join(' ')
}

/** Parágrafos de um texto simples do painel (separados por linha em branco). */
export const paragrafos = (texto = '') => texto.split(/\n\s*\n/).filter((p) => p.trim())

/** Link externo de verdade (descarta vazios e marcadores como "#"). */
export const linkExterno = (link?: string): link is string => !!link && /^https?:\/\/\S+\.\S+/i.test(link)

/** Rótulo do botão de um link de artigo: DOI, PDF ou genérico. */
export function rotuloLinkArtigo(link: string): 'DOI' | 'PDF' | 'Artigo' {
  if (/doi\.org\//i.test(link)) return 'DOI'
  if (/\.pdf($|[?#])/i.test(link)) return 'PDF'
  return 'Artigo'
}

/** "Set 2025" — formato usado nos cards do protótipo. */
export function mesAno(data: Date): string {
  return `${meses[data.getMonth()]} ${data.getFullYear()}`
}
