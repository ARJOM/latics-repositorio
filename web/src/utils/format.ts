const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

/** Texto corrido a partir de Markdown, para resumos e meta description (sem imagens, links ou marcações). */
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
    // Cada linha (parágrafo ou item de lista) vira uma frase.
    .map((linha) => (/[.!?:;…]$/.test(linha) ? linha : linha + '.'))
    .join(' ')
}

/** "Set 2025" — formato usado nos cards do protótipo. */
export function mesAno(data: Date): string {
  return `${meses[data.getMonth()]} ${data.getFullYear()}`
}
