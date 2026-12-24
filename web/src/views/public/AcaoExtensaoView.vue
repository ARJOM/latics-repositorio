<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, CalendarDays, FolderHeart, MapPin } from 'lucide-vue-next'
import EstadoLista from '@/components/site/EstadoLista.vue'
import GaleriaFotos from '@/components/site/GaleriaFotos.vue'
import ImagemProporcional from '@/components/site/ImagemProporcional.vue'
import NotFoundView from './NotFoundView.vue'
import { useDocumento } from '@/composables/useConteudo'
import { obterAtivo } from '@/services/conteudo'
import type { ProgramaExtensao } from '@/types'
import { proporcaoImagem } from '@/admin/secoes'
import { definirSeo } from '@/seo'
import { renderizarMarkdown } from '@/utils/markdown'
import { mesAno, textoPlano } from '@/utils/format'

const route = useRoute()
const { item: acao, carregando, erro } = useDocumento('acoesExtensao', computed(() => route.params.id as string))

const corpo = computed(() => (acao.value?.descricao ? renderizarMarkdown(acao.value.descricao) : ''))
const galeria = computed(() => (Array.isArray(acao.value?.galeria) ? acao.value.galeria : []))

// Programa da ação (se houver e estiver publicado), para o link de volta a ele.
const programa = shallowRef<ProgramaExtensao | null>(null)
watch(acao, async (a) => {
  programa.value = null
  if (!a?.programaId) return
  programa.value = await obterAtivo('programasExtensao', a.programaId).catch(() => null)
})

watch(acao, (a) => {
  if (!a) return
  definirSeo({
    titulo: `${a.titulo} — LATICS`,
    descricao: textoPlano(a.descricao) || `Ação de extensão do LATICS em ${a.local}, ${mesAno(a.data)}.`,
    imagem: a.imagemUrl || galeria.value[0],
    tipo: 'article',
  })
})
</script>

<template>
  <EstadoLista :carregando :erro :vazio="false">
    <NotFoundView v-if="!acao" />
    <template v-else>
      <section class="border-b border-border bg-secondary/50">
        <div :class="['mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:py-20', acao.imagemUrl && 'md:grid-cols-2']">
          <div>
            <RouterLink to="/extensao" class="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary">
              <ArrowLeft :size="16" /> Extensão
            </RouterLink>
            <p class="mt-6 text-xs font-semibold tracking-widest text-primary uppercase">Ação de extensão</p>
            <RouterLink
              v-if="programa"
              :to="`/extensao/programas/${programa.id}`"
              class="mt-3 inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-sm font-medium text-primary hover:underline"
            >
              <FolderHeart :size="15" /> {{ programa.titulo }}
            </RouterLink>
            <h1 class="mt-3 text-4xl font-extrabold md:text-5xl">{{ acao.titulo }}</h1>
            <div class="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
              <span class="flex items-center gap-1.5"><MapPin :size="17" /> {{ acao.local }}</span>
              <span class="flex items-center gap-1.5"><CalendarDays :size="17" /> {{ mesAno(acao.data) }}</span>
            </div>
          </div>
          <ImagemProporcional
            v-if="acao.imagemUrl"
            :src="acao.imagemUrl"
            :proporcao="proporcaoImagem('acoesExtensao')"
            :alt="acao.titulo"
            carregamento="eager"
            class="rounded-3xl shadow-lift"
          />
        </div>
      </section>
      <div v-if="corpo" class="conteudo-markdown mx-auto max-w-3xl px-4 py-14" v-html="corpo" />
      <section v-if="galeria.length" class="mx-auto max-w-6xl px-4 pb-16" :class="!corpo && 'pt-14'">
        <h2 class="mb-6 text-2xl font-extrabold">Fotos</h2>
        <GaleriaFotos :fotos="galeria" :titulo="acao.titulo" />
      </section>
      <p v-if="!corpo && !galeria.length" class="mx-auto max-w-3xl px-4 py-14 text-center text-muted-foreground">
        Mais informações sobre esta ação serão publicadas em breve.
      </p>
    </template>
  </EstadoLista>
</template>
