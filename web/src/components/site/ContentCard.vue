<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowUpRight, Newspaper } from 'lucide-vue-next'

// Cartão das listas (Divulgação científica, Produção científica, Notícias). O link do título cobre o cartão inteiro (::after);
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
  /** Imagem de capa (16:9) no topo do cartão; sem ela, o cartão é só texto. */
  imagem?: string
  /** Listas com capa: cartão sem imagem ganha um espaço neutro do mesmo tamanho, para a grade ficar alinhada. */
  comImagem?: boolean
}>()
</script>

<template>
  <article
    class="group relative flex flex-col rounded-2xl border border-border bg-card p-6 shadow-soft transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-lift has-[.link-cartao:focus-visible]:outline-2 has-[.link-cartao:focus-visible]:outline-offset-2 has-[.link-cartao:focus-visible]:outline-primary"
  >
    <img
      v-if="imagem"
      :src="imagem"
      alt=""
      width="640"
      height="360"
      loading="lazy"
      decoding="async"
      class="-mx-6 -mt-6 mb-5 aspect-video w-[calc(100%+3rem)] max-w-none rounded-t-2xl bg-muted object-cover"
    />
    <div v-else-if="comImagem" class="-mx-6 -mt-6 mb-5 grid aspect-video place-items-center rounded-t-2xl bg-secondary" aria-hidden="true">
      <Newspaper :size="40" :stroke-width="1.4" class="text-primary/50" />
    </div>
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
