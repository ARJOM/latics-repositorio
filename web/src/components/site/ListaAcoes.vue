<script setup lang="ts">
import { computed, ref } from 'vue'
import CartaoAcao from './CartaoAcao.vue'
import type { AcaoExtensao } from '@/types'

// Ações já ordenadas da mais recente para a mais antiga; a lista cresce de `porPagina` em `porPagina`.
const props = withDefaults(
  defineProps<{
    acoes: AcaoExtensao[]
    /** id → título dos programas, para a etiqueta de cada ação (omitir na página de um programa). */
    programas?: Record<string, string>
    porPagina?: number
  }>(),
  { porPagina: 6 },
)

const visiveis = ref(props.porPagina)
const exibidas = computed(() => props.acoes.slice(0, visiveis.value))
</script>

<template>
  <ul class="grid gap-4">
    <li v-for="acao in exibidas" :key="acao.id">
      <CartaoAcao :acao :programa="acao.programaId ? programas?.[acao.programaId] : undefined" />
    </li>
  </ul>
  <div v-if="acoes.length > visiveis" class="mt-8 flex justify-center">
    <button
      type="button"
      class="rounded-full border border-border px-6 py-2.5 font-semibold transition hover:border-primary hover:text-primary"
      @click="visiveis += porPagina"
    >
      Carregar mais
    </button>
  </div>
</template>
