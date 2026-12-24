<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, BookOpen, CalendarDays, GraduationCap, UsersRound } from 'lucide-vue-next'
import BotaoAcessarArtigo from '@/components/site/BotaoAcessarArtigo.vue'
import EstadoLista from '@/components/site/EstadoLista.vue'
import NotFoundView from './NotFoundView.vue'
import { useDocumento } from '@/composables/useConteudo'
import { definirSeo } from '@/seo'
import { linkExterno } from '@/utils/format'

const route = useRoute()
const { item: artigo, carregando, erro } = useDocumento('artigos', computed(() => route.params.id as string))

watch(artigo, (a) => {
  if (!a) return
  definirSeo({
    titulo: `${a.titulo} — LATICS`,
    descricao: a.resumo || `${a.autores}. ${a.periodico}, ${a.ano}.`,
    tipo: 'article',
  })
})
</script>

<template>
  <EstadoLista :carregando :erro :vazio="false">
    <NotFoundView v-if="!artigo" />
    <article v-else>
      <header class="border-b border-border bg-secondary/50">
        <div class="mx-auto max-w-3xl px-4 py-14 md:py-20">
          <RouterLink to="/artigos" class="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary">
            <ArrowLeft :size="16" /> Produção científica
          </RouterLink>
          <span v-if="artigo.categoria" class="mt-6 block w-fit rounded-full bg-card px-3 py-1 text-xs font-semibold text-primary">{{ artigo.categoria }}</span>
          <h1 class="mt-4 text-3xl leading-tight font-extrabold md:text-4xl">{{ artigo.titulo }}</h1>
          <div class="mt-6 space-y-2 text-sm text-muted-foreground">
            <p class="flex gap-2"><UsersRound :size="16" class="mt-0.5 shrink-0" /> {{ artigo.autores }}</p>
            <p v-if="artigo.orientadores?.length" class="flex gap-2">
              <GraduationCap :size="16" class="mt-0.5 shrink-0" /> Orientação: {{ artigo.orientadores.join(', ') }}
            </p>
            <p class="flex flex-wrap gap-x-5 gap-y-2">
              <span class="flex items-center gap-1.5 italic"><BookOpen :size="16" /> {{ artigo.periodico }}</span>
              <span class="flex items-center gap-1.5"><CalendarDays :size="16" /> {{ artigo.ano }}</span>
            </p>
          </div>
          <div class="mt-8">
            <BotaoAcessarArtigo v-if="linkExterno(artigo.link)" :id="artigo.id" :titulo="artigo.titulo" :link="artigo.link" grande />
            <p v-else class="text-sm text-muted-foreground">O link para esta publicação ainda não está disponível.</p>
          </div>
        </div>
      </header>
      <section v-if="artigo.resumo" class="mx-auto max-w-3xl px-4 py-14">
        <h2 class="text-xl font-extrabold">Resumo</h2>
        <p class="mt-4 text-[1.0625rem] leading-relaxed whitespace-pre-line text-foreground/90">{{ artigo.resumo }}</p>
      </section>
    </article>
  </EstadoLista>
</template>
