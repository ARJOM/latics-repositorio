// Busca por título, filtro por ano e "Carregar mais" das listas públicas (textos, publicações, notícias…).
// Quem usa só informa como buscar uma página; o estado, a URL e a paginação ficam aqui.
import { computed, onScopeDispose, reactive, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { palavrasBusca } from '@/utils/busca'

export interface Pagina<T, C> {
  itens: T[]
  /** Posição para buscar a próxima página; null quando não há mais. */
  cursor: C | null
}

export type Buscar<T, C> = (opcoes: { termo: string; ano?: number; cursor: C | null }) => Promise<Pagina<T, C>>

export interface ContentFilters<T> {
  termo: string
  /** 0 = todos os anos. */
  ano: number
  itens: T[]
  temMais: boolean
  carregando: boolean
  carregandoMais: boolean
  erro: boolean
  carregarMais: () => Promise<void>
}

export function useContentFilters<T, C>(buscar: Buscar<T, C>, nome: string): ContentFilters<T> {
  const route = useRoute()
  const router = useRouter()

  // Busca e ano ficam na URL (?q=…&ano=…), para o filtro sobreviver ao voltar de um item.
  const termo = ref((route.query.q as string) ?? '')
  const ano = ref(route.query.ano ? Number(route.query.ano) : 0)

  const itens = shallowRef<T[]>([])
  const cursor = shallowRef<C | null>(null)
  const carregando = ref(true)
  const carregandoMais = ref(false)
  const erro = ref(false)

  async function carregar(mais = false) {
    mais ? (carregandoMais.value = true) : (carregando.value = true)
    erro.value = false
    try {
      const r = await buscar({ termo: termo.value, ano: ano.value || undefined, cursor: mais ? cursor.value : null })
      itens.value = mais ? [...itens.value, ...r.itens] : r.itens
      cursor.value = r.cursor
    } catch (e) {
      console.error(`Erro ao carregar ${nome}:`, e)
      erro.value = true
    } finally {
      carregando.value = false
      carregandoMais.value = false
    }
  }

  let espera: ReturnType<typeof setTimeout> | undefined
  watch([termo, ano], () => {
    clearTimeout(espera)
    espera = setTimeout(() => {
      router.replace({ query: { ...(termo.value.trim() && { q: termo.value.trim() }), ...(ano.value && { ano: String(ano.value) }) } })
      carregar()
    }, 350)
  })
  // Ao sair da página antes da espera acabar, a busca não pode ir para a URL da página seguinte.
  onScopeDispose(() => clearTimeout(espera))
  carregar()

  return reactive({
    termo,
    ano,
    itens,
    temMais: computed(() => cursor.value !== null),
    carregando,
    carregandoMais,
    erro,
    carregarMais: () => carregar(true),
  }) as ContentFilters<T>
}

/**
 * Para coleções pequenas (ex.: publicações): carrega tudo uma vez e busca, filtra e pagina no navegador.
 * A busca casa o começo das palavras do título, sem acento e sem diferenciar maiúsculas.
 */
export function paginarNoNavegador<T>(
  carregarTodos: () => Promise<T[]>,
  campos: { titulo: (item: T) => string; ano?: (item: T) => number },
  tamanho = 12,
): Buscar<T, number> {
  let todos: Promise<T[]> | null = null
  return async ({ termo, ano, cursor }) => {
    todos ??= carregarTodos()
    const lista = await todos.catch((e) => {
      todos = null // tenta de novo na próxima busca
      throw e
    })
    const palavras = palavrasBusca(termo)
    const filtrados = lista.filter((item) => {
      if (ano && campos.ano && campos.ano(item) !== ano) return false
      const doTitulo = palavrasBusca(campos.titulo(item))
      return palavras.every((p) => doTitulo.some((w) => w.startsWith(p)))
    })
    const inicio = cursor ?? 0
    const fim = inicio + tamanho
    return { itens: filtrados.slice(inicio, fim), cursor: fim < filtrados.length ? fim : null }
  }
}
