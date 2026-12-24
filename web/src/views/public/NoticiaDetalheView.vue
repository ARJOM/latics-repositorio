<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, CalendarDays, UserRound } from 'lucide-vue-next'
import EstadoLista from '@/components/site/EstadoLista.vue'
import ImagemProporcional from '@/components/site/ImagemProporcional.vue'
import NotFoundView from './NotFoundView.vue'
import { useDocumento } from '@/composables/useConteudo'
import { proporcaoImagem } from '@/admin/secoes'
import { mesAno } from '@/utils/format'
import { renderizarMarkdown } from '@/utils/markdown'
import { definirSeo, primeiraImagem } from '@/seo'
import { registrarVisualizacao } from '@/services/estatisticas'

const route = useRoute()
const { item: noticia, carregando, erro } = useDocumento('noticias', computed(() => route.params.id as string))

const corpo = computed(() => (noticia.value?.conteudo ? renderizarMarkdown(noticia.value.conteudo) : ''))

watch(noticia, (n) => {
  if (!n) return
  definirSeo({ titulo: `${n.titulo} — LATICS`, descricao: n.resumo || n.titulo, imagem: n.imagemUrl || primeiraImagem(n.conteudo), tipo: 'article' })
  registrarVisualizacao('noticias', n.id)
})
</script>

<template>
  <EstadoLista :carregando :erro :vazio="false">
    <NotFoundView v-if="!noticia" />
    <article v-else>
      <header class="border-b border-border bg-secondary/50">
        <div class="mx-auto max-w-3xl px-4 py-14 md:py-20">
          <RouterLink to="/noticias" class="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary">
            <ArrowLeft :size="16" /> Notícias
          </RouterLink>
          <h1 class="mt-6 text-3xl leading-tight font-extrabold md:text-5xl">{{ noticia.titulo }}</h1>
          <p class="mt-5 text-lg text-muted-foreground">{{ noticia.resumo }}</p>
          <p class="mt-6 flex flex-wrap gap-5 text-sm text-muted-foreground">
            <span class="flex items-center gap-1.5"><UserRound :size="16" /> {{ noticia.autor }}</span>
            <span class="flex items-center gap-1.5"><CalendarDays :size="16" /> {{ mesAno(noticia.data) }}</span>
          </p>
        </div>
      </header>
      <div v-if="noticia.imagemUrl" class="mx-auto max-w-4xl px-4 pt-10">
        <ImagemProporcional :src="noticia.imagemUrl" :proporcao="proporcaoImagem('noticias')" :alt="noticia.titulo" carregamento="eager" class="rounded-3xl shadow-lift" />
      </div>
      <!-- HTML vindo do Markdown já sanitizado por DOMPurify em renderizarMarkdown. -->
      <div v-if="corpo" class="conteudo-markdown mx-auto max-w-3xl px-4 py-14" v-html="corpo" />
    </article>
  </EstadoLista>
</template>
