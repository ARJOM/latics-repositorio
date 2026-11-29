<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowUpRight } from 'lucide-vue-next'

// Cartão das listas (Textos Autorais, Artigos, Notícias). O link do título cobre o cartão inteiro (::after);
// o slot "acao" fica acima dele (z-10), então pode ter um link próprio sem link dentro de link.
defineProps<{
  to: string
  titulo: string
  /** Etiqueta no canto superior esquerdo (categoria). */
  tag?: string
  /** Texto no canto superior direito (data ou ano). */
  data?: string
  /** Linha logo abaixo do título (ex.: periódico). */
  subtitulo?: string
  resumo?: string
  /** Texto do rodapé (autor). */
  rodape?: string
}>()
</script>

<template>
  <article
    class="group relative flex flex-col rounded-2xl border border-border bg-card p-6 shadow-soft transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-lift has-[.link-cartao:focus-visible]:outline-2 has-[.link-cartao:focus-visible]:outline-offset-2 has-[.link-cartao:focus-visible]:outline-primary"
  >
    <div class="flex min-h-6 items-center justify-between gap-3 text-xs">
      <span v-if="tag" class="rounded-full bg-secondary px-3 py-1 font-semibold text-primary">{{ tag }}</span>
      <span v-else />
      <span v-if="data" class="shrink-0 text-muted-foreground">{{ data }}</span>
    </div>
    <h2 class="mt-5 text-lg leading-snug font-bold">
      <RouterLink :to class="link-cartao outline-none after:absolute after:inset-0 after:rounded-2xl">{{ titulo }}</RouterLink>
    </h2>
    <p v-if="subtitulo" class="mt-1 text-sm text-muted-foreground italic">{{ subtitulo }}</p>
    <p class="mt-2 line-clamp-3 flex-1 text-sm text-muted-foreground">{{ resumo }}</p>
    <div class="mt-6 flex items-center justify-between gap-3 text-sm">
      <span class="line-clamp-1 font-medium">{{ rodape }}</span>
      <slot name="acao">
        <ArrowUpRight :size="18" class="shrink-0 text-muted-foreground transition group-hover:text-primary" />
      </slot>
    </div>
  </article>
</template>
