<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue'
import { ImagePlus, Loader2, X } from 'lucide-vue-next'
import { enviarImagem, problemaImagem } from '@/services/admin'
import { mensagemErro } from '@/utils/erros'
import { reduzirImagem } from '@/utils/imagem'
import { imagemMarkdown, inserirBloco } from '@/utils/markdownImagem'

// Texto em Markdown com o botão "Inserir imagem": envia o arquivo e escreve a imagem onde o cursor estava.
const props = defineProps<{ id: string; pasta: string; obrigatorio?: boolean; larguraMax?: number; classe: string }>()
const model = defineModel<string>({ required: true })
const emit = defineEmits<{ enviando: [valor: boolean] }>()

const area = ref<HTMLTextAreaElement | null>(null)
const dialogo = ref<HTMLDialogElement | null>(null)
const aberto = ref(false)
const arquivo = ref<File | null>(null)
const previa = ref('')
const descricao = ref('')
const fonte = ref('')
const erro = ref('')
const enviando = ref(false)

// Última posição do cursor; null = a pessoa ainda não entrou no campo, e a imagem vai para o fim.
let cursor: number | null = null
const guardarCursor = () => (cursor = area.value?.selectionEnd ?? null)

function trocarPrevia(a: File | null) {
  if (previa.value) URL.revokeObjectURL(previa.value)
  previa.value = a ? URL.createObjectURL(a) : ''
}

function abrir() {
  arquivo.value = null
  trocarPrevia(null)
  descricao.value = fonte.value = erro.value = ''
  aberto.value = true
  dialogo.value?.showModal()
}

function escolher(e: Event) {
  const input = e.target as HTMLInputElement
  const escolhido = input.files?.[0]
  input.value = ''
  if (!escolhido) return
  erro.value = escolhido.type.startsWith('image/') ? '' : problemaImagem(escolhido)
  if (erro.value) return
  arquivo.value = escolhido
  trocarPrevia(escolhido)
}

async function inserir() {
  if (enviando.value) return
  if (!arquivo.value) return (erro.value = 'Escolha uma imagem.')
  erro.value = ''
  enviando.value = true
  emit('enviando', true)
  try {
    const reduzida = await reduzirImagem(arquivo.value, props.larguraMax)
    const problema = problemaImagem(reduzida)
    if (problema) return (erro.value = problema)
    const url = await enviarImagem(reduzida, props.pasta)
    // A janela foi fechada à força durante o envio: a pessoa desistiu.
    if (!aberto.value) return
    const r = inserirBloco(model.value, cursor ?? model.value.length, imagemMarkdown(url, descricao.value, fonte.value))
    model.value = r.texto
    cursor = r.cursor
    dialogo.value?.close()
    await nextTick()
    area.value?.focus()
    area.value?.setSelectionRange(r.cursor, r.cursor)
  } catch (e) {
    erro.value = mensagemErro(e)
  } finally {
    enviando.value = false
    emit('enviando', false)
  }
}

function clicouFundo(e: MouseEvent) {
  if (e.target === dialogo.value && !enviando.value) dialogo.value?.close()
}

onBeforeUnmount(() => {
  aberto.value = false
  trocarPrevia(null)
})
</script>

<template>
  <div>
    <button
      type="button"
      class="mb-2 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium transition hover:border-primary hover:text-primary disabled:opacity-60"
      :disabled="enviando"
      @click="abrir"
    >
      <ImagePlus :size="16" /> Inserir imagem
    </button>
    <textarea :id ref="area" v-model="model" rows="14" :required="obrigatorio" :class="[classe, 'font-mono']" @blur="guardarCursor" />

    <!-- Fora do formulário da página, para o Enter daqui não salvar o item. -->
    <Teleport to="body">
      <dialog
        ref="dialogo"
        class="m-auto w-[min(520px,calc(100vw-2rem))] max-w-none rounded-3xl bg-card p-0 text-foreground shadow-lift backdrop:bg-navy/70 backdrop:backdrop-blur-sm"
        aria-label="Inserir imagem"
        @cancel="enviando && $event.preventDefault()"
        @close="aberto = false"
        @click="clicouFundo"
      >
        <form v-if="aberto" class="space-y-4 p-4 sm:p-6" @submit.prevent="inserir">
          <div class="flex items-center justify-between gap-4">
            <h2 class="font-semibold">Inserir imagem</h2>
            <button type="button" class="grid h-9 w-9 place-items-center rounded-full transition hover:bg-muted disabled:opacity-40" :disabled="enviando" aria-label="Cancelar" @click="dialogo?.close()">
              <X :size="18" />
            </button>
          </div>

          <img v-if="previa" :src="previa" alt="Prévia da imagem escolhida" class="mx-auto max-h-56 rounded-xl" />
          <label
            :class="[
              'inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium transition focus-within:ring-2 focus-within:ring-ring/30 hover:border-primary hover:text-primary',
              enviando && 'pointer-events-none opacity-60',
            ]"
          >
            <ImagePlus :size="16" /> {{ arquivo ? 'Trocar imagem' : 'Escolher imagem' }}
            <input type="file" accept="image/*" class="sr-only" :disabled="enviando" @change="escolher" />
          </label>

          <div>
            <label :for="`${id}-img-descricao`" class="mb-1.5 block text-sm font-medium">Descrição da imagem<span class="text-destructive"> *</span></label>
            <input :id="`${id}-img-descricao`" v-model="descricao" required :disabled="enviando" :class="classe" />
            <p class="mt-1.5 text-xs text-muted-foreground">Não aparece no texto: é lida em voz alta para quem não enxerga a imagem.</p>
          </div>
          <div>
            <label :for="`${id}-img-fonte`" class="mb-1.5 block text-sm font-medium">Legenda ou fonte</label>
            <input :id="`${id}-img-fonte`" v-model="fonte" :disabled="enviando" placeholder="Google Imagens" :class="classe" />
            <p class="mt-1.5 text-xs text-muted-foreground">Opcional. Aparece abaixo da imagem, depois de "Fonte:". Para uma legenda, comece com "Legenda:".</p>
          </div>

          <p v-if="erro" class="text-sm text-destructive" role="alert">{{ erro }}</p>

          <div class="flex justify-end gap-2">
            <button type="button" class="rounded-full px-4 py-2 text-sm font-medium transition hover:bg-muted disabled:opacity-40" :disabled="enviando" @click="dialogo?.close()">Cancelar</button>
            <button
              type="submit"
              class="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
              :disabled="enviando"
            >
              <Loader2 v-if="enviando" :size="16" class="animate-spin" />
              {{ enviando ? 'Enviando…' : 'Inserir no texto' }}
            </button>
          </div>
        </form>
      </dialog>
    </Teleport>
  </div>
</template>
