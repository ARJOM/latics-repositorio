<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import about from '@/assets/about.jpg'
import { useConfig } from '@/composables/useConteudo'
import { sitePadrao } from '@/services/padroes'
import { paragrafos } from '@/utils/format'
import { renderizarMarkdown } from '@/utils/markdown'

// Título e imagem são os da seção "Quem somos" da Home. Sem o texto próprio, a página mostra o da Home.
const site = useConfig('site', sitePadrao)
const corpo = computed(() => (site.value.quemSomosPagina?.trim() ? renderizarMarkdown(site.value.quemSomosPagina) : ''))
</script>

<template>
  <article>
    <!-- Sem o fundo azulado das outras páginas: as imagens de "Quem somos" têm fundo branco. -->
    <header class="border-b border-border">
      <div class="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
        <div>
          <RouterLink to="/" class="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary">
            <ArrowLeft :size="16" /> Início
          </RouterLink>
          <p class="mt-6 mb-3 text-xs font-semibold tracking-widest text-primary uppercase">Quem somos</p>
          <h1 class="text-4xl font-extrabold md:text-5xl">{{ site.quemSomosTitulo }}</h1>
        </div>
        <img
          :src="site.quemSomosImagemUrl || about"
          :alt="site.quemSomosImagemUrl ? '' : 'Ilustração de profissionais de saúde usando tecnologia'"
          width="1024"
          height="1024"
          class="mx-auto w-full max-w-md rounded-3xl"
        />
      </div>
    </header>
    <!-- HTML vindo do Markdown já sanitizado por DOMPurify em renderizarMarkdown. -->
    <div v-if="corpo" class="conteudo-markdown mx-auto max-w-3xl px-4 py-14" v-html="corpo" />
    <div v-else class="conteudo-markdown mx-auto max-w-3xl px-4 py-14">
      <p v-for="(p, i) in paragrafos(site.quemSomosTexto)" :key="i">{{ p }}</p>
    </div>
  </article>
</template>
