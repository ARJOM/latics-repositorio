// Busca por título no Firestore: cada texto guarda as palavras normalizadas do título em `palavras`,
// e a consulta usa array-contains. Usado pelo site, pelo painel e pelo script de importação do blog.

const ignorar = new Set(['para', 'com', 'dos', 'das', 'nos', 'nas', 'uma', 'por', 'que', 'pela', 'pelo', 'sobre', 'entre'])

/** Remove acentos e pontuação, deixa em minúsculas. */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
}

/** Palavras do título que entram no índice de busca (3+ letras, sem repetição). */
export function palavrasBusca(titulo: string): string[] {
  const palavras = normalizar(titulo)
    .split(/[\s-]+/)
    .filter((p) => p.length >= 3 && !ignorar.has(p))
  return [...new Set(palavras)]
}

/**
 * Identifica um nome sem diferenciar acentos, maiúsculas e espaços repetidos; também serve na URL
 * ("Marcelo  Costa Fernandes" → "marcelo-costa-fernandes").
 */
export const chaveNome = (nome: string) => normalizar(nome).trim().replace(/[\s-]+/g, '-')

/** Opções de filtro a partir de nomes digitados: agrupa pela chave e exibe a grafia mais usada. */
export function agruparNomes(nomes: string[]): { valor: string; nome: string }[] {
  const grafias = new Map<string, Map<string, number>>()
  for (const n of nomes) {
    const nome = n.replace(/\s+/g, ' ').trim()
    const chave = chaveNome(nome)
    if (!chave) continue
    const usos = grafias.get(chave) ?? new Map<string, number>()
    grafias.set(chave, usos.set(nome, (usos.get(nome) ?? 0) + 1))
  }
  return [...grafias]
    .map(([valor, usos]) => ({ valor, nome: [...usos].sort((a, b) => b[1] - a[1])[0]![0] }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
}
