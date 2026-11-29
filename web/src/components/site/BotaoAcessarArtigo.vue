<script setup lang="ts">
import { computed } from 'vue'
import { ExternalLink } from 'lucide-vue-next'
import { registrarVisualizacao } from '@/services/estatisticas'
import { rotuloLinkArtigo } from '@/utils/format'

// Link externo do artigo (DOI ou PDF), usado no cartão e na página do artigo; conta como um acesso.
const props = defineProps<{ id: string; titulo: string; link: string; grande?: boolean }>()

const rotulo = computed(() => rotuloLinkArtigo(props.link))
const texto = computed(() => (rotulo.value === 'Artigo' ? 'Acessar' : `Acessar ${rotulo.value}`))
</script>

<template>
  <a
    :href="link"
    target="_blank"
    rel="noopener noreferrer"
    :aria-label="`${texto}: ${titulo} (abre em nova aba)`"
    :class="[
      'relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
      grande
        ? 'bg-primary px-6 py-3 text-primary-foreground shadow-lift hover:-translate-y-0.5'
        : 'border border-border px-3 py-1 text-xs hover:border-primary hover:text-primary',
    ]"
    @click="registrarVisualizacao('artigos', id)"
  >
    {{ texto }} <ExternalLink :size="grande ? 18 : 13" />
  </a>
</template>
