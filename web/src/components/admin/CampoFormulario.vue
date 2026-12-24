<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Plus, Trash2 } from 'lucide-vue-next'
import type { Campo } from '@/admin/secoes'
import { enviarImagem, listarTodos, TAMANHO_MAX_IMAGEM, type Registro } from '@/services/admin'
import { mensagemErro } from '@/utils/erros'
import RecorteImagem from './RecorteImagem.vue'
import { reduzirImagem } from '@/utils/imagem'

const props = defineProps<{ campo: Campo; pasta: string }>()
const model = defineModel<unknown>()

const id = computed(() => `campo-${props.campo.nome}`)
const base =
  'w-full rounded-xl border border-input bg-card px-4 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/30'

// Datas: o Firestore guarda Date; o <input type="date"> trabalha com "AAAA-MM-DD".
const dataTexto = computed({
  get: () => {
    const d = model.value
    if (!(d instanceof Date) || isNaN(d.getTime())) return ''
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  },
  set: (v: string) => {
    if (!v) return (model.value = null)
    const [a, m, d] = v.split('-').map(Number)
    model.value = new Date(a!, m! - 1, d!)
  },
})

const texto = computed({
  get: () => (model.value ?? '') as string,
  set: (v: string) => (model.value = v),
})

// Links: com `dominios`, só aceita endereços desses sites (mensagem própria em vez da genérica do navegador).
const inputUrl = ref<HTMLInputElement | null>(null)
const erroUrl = ref('')
function validarUrl() {
  if (props.campo.tipo !== 'url') return
  const dominios = props.campo.dominios
  const valor = String(model.value ?? '').trim()
  let msg = ''
  if (valor && dominios?.length) {
    let host = ''
    try {
      host = new URL(valor).hostname.toLowerCase()
    } catch {
      /* endereço incompleto: o próprio type="url" avisa */
    }
    if (host && !dominios.some((d) => host === d || host.endsWith('.' + d))) msg = `Use um link de ${dominios.join(' ou ')}.`
  }
  erroUrl.value = msg
  inputUrl.value?.setCustomValidity(msg)
}
/** Ao sair do campo: número do ORCID vira link; endereço sem protocolo ganha https://. */
function completarUrl() {
  const valor = String(model.value ?? '').trim()
  if (props.campo.dominios?.includes('orcid.org') && /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(valor)) {
    texto.value = `https://orcid.org/${valor.toUpperCase()}`
  } else if (valor && !/^https?:\/\//i.test(valor) && /^[\w-]+(\.[\w-]+)+(\/|$)/.test(valor)) {
    texto.value = `https://${valor}`
  }
  validarUrl()
}
// Só os campos de link observam o valor (nos demais o modelo pode ser Date, número, lista…).
if (props.campo.tipo === 'url') watch(texto, validarUrl, { flush: 'post' })

const numero = computed({
  get: () => (model.value ?? '') as number | '',
  set: (v: number | '') => (model.value = v === '' ? null : Number(v)),
})

// Imagem: com `proporcao`, o arquivo passa pelo recorte (que também reduz o tamanho) antes do envio.
const enviando = ref(false)
const erroUpload = ref('')
const paraRecortar = ref<File | null>(null)
function escolherImagem(e: Event) {
  const arquivo = (e.target as HTMLInputElement).files?.[0]
  ;(e.target as HTMLInputElement).value = ''
  if (!arquivo) return
  erroUpload.value = ''
  if (!arquivo.type.startsWith('image/')) return (erroUpload.value = 'Escolha um arquivo de imagem.')
  if (props.campo.proporcao) {
    if (arquivo.size > 20 * 1024 * 1024) return (erroUpload.value = 'A imagem precisa ter no máximo 20 MB.')
    paraRecortar.value = arquivo
    return
  }
  enviar(arquivo)
}
function recortou(arquivo: File) {
  paraRecortar.value = null
  enviar(arquivo)
}
/** Mensagem de erro se o arquivo não puder ser enviado (mesmas condições do storage.rules). */
function problemaImagem(arquivo: File) {
  if (!arquivo.type.startsWith('image/')) return `"${arquivo.name}" não é uma imagem (use JPG, PNG ou WebP).`
  if (arquivo.size > TAMANHO_MAX_IMAGEM) {
    const mb = (arquivo.size / 1024 / 1024).toFixed(1).replace('.', ',')
    return `"${arquivo.name}" tem ${mb} MB; o máximo é ${TAMANHO_MAX_IMAGEM / 1024 / 1024} MB.`
  }
  return ''
}
async function enviar(arquivo: File) {
  const problema = problemaImagem(arquivo)
  if (problema) return (erroUpload.value = problema)
  enviando.value = true
  try {
    model.value = await enviarImagem(arquivo, props.pasta)
  } catch (err) {
    erroUpload.value = mensagemErro(err)
  } finally {
    enviando.value = false
  }
}

// Galeria: lista de URLs. As fotos são reduzidas (sem recorte) e enviadas uma a uma.
const galeria = computed(() => (Array.isArray(model.value) ? (model.value as string[]) : []))
const maxFotos = computed(() => props.campo.maxItens ?? 20)
const faltamEnviar = ref(0)
async function adicionarFotos(e: Event) {
  const input = e.target as HTMLInputElement
  let arquivos = [...(input.files ?? [])]
  input.value = ''
  if (!arquivos.length) return
  const erros: string[] = []
  const livres = maxFotos.value - galeria.value.length
  if (arquivos.length > livres) {
    erros.push(`A galeria aceita até ${maxFotos.value} fotos; ${arquivos.length - livres} não foram adicionadas.`)
    arquivos = arquivos.slice(0, Math.max(0, livres))
  }
  erroUpload.value = ''
  faltamEnviar.value = arquivos.length
  for (const original of arquivos) {
    try {
      const arquivo = original.type.startsWith('image/') ? await reduzirImagem(original, props.campo.larguraMax) : original
      const problema = problemaImagem(arquivo)
      if (problema) erros.push(problema)
      else model.value = [...galeria.value, await enviarImagem(arquivo, props.pasta)]
    } catch (err) {
      erros.push(`"${original.name}": ${mensagemErro(err)}`)
    } finally {
      faltamEnviar.value--
    }
  }
  erroUpload.value = erros.join(' ')
}
function moverFoto(i: number, d: -1 | 1) {
  const lista = [...galeria.value]
  ;[lista[i], lista[i + d]] = [lista[i + d]!, lista[i]!]
  model.value = lista
}
const removerFoto = (i: number) => (model.value = galeria.value.filter((_, j) => j !== i))

// Lista de textos (ex.: coordenadores). Itens vazios são descartados ao salvar.
const lista = computed(() => (Array.isArray(model.value) ? (model.value as string[]) : []))
const alterarLista = (itens: string[]) => (model.value = itens)
const listaNova = ref<HTMLElement | null>(null)
async function adicionarItemLista() {
  alterarLista([...lista.value, ''])
  await nextTick()
  ;[...(listaNova.value?.querySelectorAll<HTMLInputElement>('input') ?? [])].at(-1)?.focus()
}

// Sugestões da lista: nomes da equipe ainda não escolhidos. São só uma ajuda; sem elas o campo funciona igual.
const nomesEquipe = ref<string[]>([])
if (props.campo.sugerirEquipe) {
  listarTodos('equipe', 'ordem', 'asc')
    .then((r) => (nomesEquipe.value = r.map((m) => String(m.nome ?? '').replace(/\s+/g, ' ').trim()).filter(Boolean)))
    .catch((e) => console.warn('Não foi possível carregar as sugestões da equipe:', e))
}
const sugestoes = computed(() => nomesEquipe.value.filter((n) => !lista.value.includes(n)))

// Referência: opções vêm da coleção indicada; itens ocultos aparecem marcados.
const opcoesRef = ref<Registro[]>([])
const carregandoRef = ref(false)
if (props.campo.tipo === 'referencia' && props.campo.colecaoRef) {
  carregandoRef.value = true
  listarTodos(props.campo.colecaoRef, 'ordem', 'asc')
    .then((r) => (opcoesRef.value = r))
    .catch((e) => (erroUpload.value = mensagemErro(e)))
    .finally(() => (carregandoRef.value = false))
}

// Indicadores
type Indicador = { valor: string; rotulo: string }
const indicadores = computed(() => (Array.isArray(model.value) ? (model.value as Indicador[]) : []))
const alterarIndicadores = (lista: Indicador[]) => (model.value = lista)
</script>

<template>
  <div>
    <label :for="id" class="mb-1.5 block text-sm font-medium">
      {{ campo.rotulo }}<span v-if="campo.obrigatorio" class="text-destructive"> *</span>
    </label>

    <input v-if="campo.tipo === 'texto'" :id v-model="texto" :required="campo.obrigatorio" :class="base" />
    <template v-else-if="campo.tipo === 'url'">
      <input
        :id
        ref="inputUrl"
        v-model="texto"
        type="url"
        :placeholder="campo.placeholder ?? 'https://'"
        :required="campo.obrigatorio"
        :aria-invalid="!!erroUrl"
        :aria-describedby="erroUrl ? `${id}-erro` : undefined"
        :class="base"
        @change="completarUrl"
      />
      <p v-if="erroUrl" :id="`${id}-erro`" class="mt-1.5 text-sm text-destructive">{{ erroUrl }}</p>
    </template>
    <input v-else-if="campo.tipo === 'numero'" :id v-model="numero" type="number" :required="campo.obrigatorio" :class="base" />
    <input v-else-if="campo.tipo === 'data'" :id v-model="dataTexto" type="date" :required="campo.obrigatorio" :class="base" />
    <textarea v-else-if="campo.tipo === 'textarea'" :id v-model="texto" rows="4" :required="campo.obrigatorio" :class="base" />
    <textarea v-else-if="campo.tipo === 'markdown'" :id v-model="texto" rows="14" :required="campo.obrigatorio" :class="[base, 'font-mono']" />

    <select v-else-if="campo.tipo === 'select'" :id v-model="texto" :required="campo.obrigatorio" :class="base">
      <option v-if="!campo.obrigatorio" value="">—</option>
      <option v-for="o in campo.opcoes" :key="o" :value="o">{{ o }}</option>
    </select>

    <div v-else-if="campo.tipo === 'imagem'" class="flex flex-wrap items-center gap-4">
      <div class="grid h-24 place-items-center overflow-hidden rounded-xl border border-border bg-muted" :style="{ aspectRatio: campo.proporcao ?? 3 / 2 }">
        <img v-if="texto" :src="texto" alt="" class="h-full w-full object-cover" />
        <ImagePlus v-else :size="24" class="text-muted-foreground" />
      </div>
      <div class="space-y-2">
        <label class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium transition hover:border-primary hover:text-primary">
          <Loader2 v-if="enviando" :size="16" class="animate-spin" />
          <ImagePlus v-else :size="16" />
          {{ enviando ? 'Enviando…' : texto ? 'Trocar imagem' : 'Enviar imagem' }}
          <input :id type="file" accept="image/*" class="sr-only" :disabled="enviando" @change="escolherImagem" />
        </label>
        <button v-if="texto && !campo.obrigatorio" type="button" class="block text-sm text-muted-foreground hover:text-destructive" @click="model = ''">
          Remover imagem
        </button>
        <!-- Impede salvar um campo obrigatório sem imagem. -->
        <input v-if="campo.obrigatorio" :value="texto" required tabindex="-1" class="sr-only" aria-hidden="true" />
      </div>
      <p v-if="erroUpload" class="w-full text-sm text-destructive">{{ erroUpload }}</p>
      <RecorteImagem
        v-if="campo.proporcao"
        :arquivo="paraRecortar"
        :proporcao="campo.proporcao"
        :largura-max="campo.larguraMax"
        @confirmar="recortou"
        @cancelar="paraRecortar = null"
      />
    </div>

    <div v-else-if="campo.tipo === 'lista'" ref="listaNova" class="space-y-2">
      <div v-for="(item, i) in lista" :key="i" class="flex gap-2">
        <input
          :id="i === 0 ? id : undefined"
          :value="item"
          :placeholder="campo.placeholder"
          :aria-label="`${campo.rotulo} ${i + 1}`"
          :list="campo.sugerirEquipe ? `${id}-sugestoes` : undefined"
          :class="base"
          @input="alterarLista(lista.map((x, j) => (j === i ? ($event.target as HTMLInputElement).value : x)))"
          @keydown.enter.prevent="adicionarItemLista"
        />
        <button type="button" class="shrink-0 px-2 text-muted-foreground hover:text-destructive" :aria-label="`Remover ${item || 'item ' + (i + 1)}`" @click="alterarLista(lista.filter((_, j) => j !== i))">
          <Trash2 :size="18" />
        </button>
      </div>
      <datalist v-if="campo.sugerirEquipe" :id="`${id}-sugestoes`">
        <option v-for="n in sugestoes" :key="n" :value="n" />
      </datalist>
      <button type="button" class="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline" @click="adicionarItemLista">
        <Plus :size="16" /> Adicionar nome
      </button>
    </div>

    <template v-else-if="campo.tipo === 'referencia'">
      <select :id v-model="texto" :required="campo.obrigatorio" :disabled="carregandoRef" :class="base">
        <option value="">{{ carregandoRef ? 'Carregando…' : (campo.opcaoVazia ?? '—') }}</option>
        <option v-for="o in opcoesRef" :key="o.id" :value="o.id">{{ o.titulo }}{{ o.active ? '' : ' (oculto)' }}</option>
        <!-- Referência a um documento que não está mais na lista: mantém o valor visível. -->
        <option v-if="texto && !carregandoRef && !opcoesRef.some((o) => o.id === texto)" :value="texto">Item removido ou inexistente ({{ texto }})</option>
      </select>
      <p v-if="erroUpload" class="mt-1.5 text-sm text-destructive">{{ erroUpload }}</p>
    </template>

    <div v-else-if="campo.tipo === 'galeria'" class="space-y-3">
      <ul v-if="galeria.length" class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        <li v-for="(url, i) in galeria" :key="url" class="overflow-hidden rounded-xl border border-border bg-muted">
          <img :src="url" :alt="`Foto ${i + 1}`" class="aspect-[4/3] w-full object-cover" loading="lazy" />
          <div class="flex items-center justify-between gap-1 px-1.5 py-1">
            <span class="px-1 text-xs text-muted-foreground">{{ i + 1 }}</span>
            <div class="flex">
              <button type="button" class="rounded-lg p-1.5 text-muted-foreground hover:text-primary disabled:opacity-30" :disabled="i === 0" :aria-label="`Mover foto ${i + 1} para antes`" @click="moverFoto(i, -1)">
                <ArrowLeft :size="16" />
              </button>
              <button type="button" class="rounded-lg p-1.5 text-muted-foreground hover:text-primary disabled:opacity-30" :disabled="i === galeria.length - 1" :aria-label="`Mover foto ${i + 1} para depois`" @click="moverFoto(i, 1)">
                <ArrowRight :size="16" />
              </button>
              <button type="button" class="rounded-lg p-1.5 text-muted-foreground hover:text-destructive" :aria-label="`Remover foto ${i + 1}`" @click="removerFoto(i)">
                <Trash2 :size="16" />
              </button>
            </div>
          </div>
        </li>
      </ul>
      <label
        v-if="galeria.length < maxFotos || faltamEnviar"
        class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium transition focus-within:ring-2 focus-within:ring-ring/30 hover:border-primary hover:text-primary"
      >
        <Loader2 v-if="faltamEnviar" :size="16" class="animate-spin" />
        <ImagePlus v-else :size="16" />
        {{ faltamEnviar ? `Enviando… (${faltamEnviar} restante${faltamEnviar > 1 ? 's' : ''})` : 'Adicionar fotos' }}
        <input :id type="file" accept="image/*" multiple class="sr-only" :disabled="!!faltamEnviar" @change="adicionarFotos" />
      </label>
      <p v-if="erroUpload" class="text-sm text-destructive" role="alert">{{ erroUpload }}</p>
      <p class="text-xs text-muted-foreground">{{ galeria.length }} de {{ maxFotos }} fotos. Remover uma foto só vale depois de salvar.</p>
    </div>

    <div v-else-if="campo.tipo === 'indicadores'" class="space-y-2">
      <div v-for="(ind, i) in indicadores" :key="i" class="flex gap-2">
        <input
          :value="ind.valor"
          placeholder="+40"
          :class="base.replace('w-full', 'w-32 shrink-0')"
          :aria-label="`Valor do indicador ${i + 1}`"
          @input="alterarIndicadores(indicadores.map((x, j) => (j === i ? { ...x, valor: ($event.target as HTMLInputElement).value } : x)))"
        />
        <input
          :value="ind.rotulo"
          placeholder="ações"
          :class="base"
          :aria-label="`Rótulo do indicador ${i + 1}`"
          @input="alterarIndicadores(indicadores.map((x, j) => (j === i ? { ...x, rotulo: ($event.target as HTMLInputElement).value } : x)))"
        />
        <button type="button" class="shrink-0 px-2 text-muted-foreground hover:text-destructive" aria-label="Remover indicador" @click="alterarIndicadores(indicadores.filter((_, j) => j !== i))">
          <Trash2 :size="18" />
        </button>
      </div>
      <button type="button" class="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline" @click="alterarIndicadores([...indicadores, { valor: '', rotulo: '' }])">
        <Plus :size="16" /> Adicionar indicador
      </button>
    </div>

    <p v-if="campo.ajuda" class="mt-1.5 text-xs text-muted-foreground">{{ campo.ajuda }}</p>
  </div>
</template>
