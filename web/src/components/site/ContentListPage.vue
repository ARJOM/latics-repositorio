<script setup lang="ts" generic="T extends { id: string }">
import { Search } from 'lucide-vue-next'
import PageHeader from './PageHeader.vue'
import EstadoLista from './EstadoLista.vue'
import type { ContentFilters } from '@/composables/useContentFilters'

// Página de lista com cabeçalho, "Buscar por título", "Filtrar por ano" (opcional), grade de cartões e "Carregar mais".
// O estado vem de useContentFilters; cada item é desenhado pelo slot "card" (normalmente um ContentCard).
defineProps<{
  eyebrow?: string
  title: string
  description: string
  /** Exemplo exibido no campo de busca. */
  exemploBusca: string
  /** Opções do filtro de ano; sem elas, ele não aparece. */
  anos?: number[]
  filtros: ContentFilters<T>
}>()

defineSlots<{
  card(props: { item: T }): unknown
  /** Abas entre o cabeçalho e a busca (AbasPagina). */
  abas?(): unknown
}>()
</script>

<template>
  <PageHeader :eyebrow :title :description />

  <div v-if="$slots.abas" class="mx-auto max-w-6xl px-4 pt-6"><slot name="abas" /></div>

  <div :class="['mx-auto max-w-6xl px-4', $slots.abas ? 'pt-6' : 'pt-10']">
    <div class="flex flex-col gap-3 sm:flex-row">
      <label class="relative flex-1">
        <span class="sr-only">Buscar por título</span>
        <Search :size="18" class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground" />
        <input
          v-model="filtros.termo"
          type="search"
          :placeholder="`Buscar por título (ex.: ${exemploBusca})`"
          class="w-full rounded-full border border-input bg-card py-3 pr-4 pl-11 text-sm shadow-soft outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/30"
        />
      </label>
      <label v-if="anos">
        <span class="sr-only">Filtrar por ano</span>
        <select
          v-model="filtros.ano"
          class="w-full rounded-full border border-input bg-card px-5 py-3 text-sm shadow-soft outline-none focus:border-primary sm:w-44"
        >
          <option :value="0">Todos os anos</option>
          <option v-for="a in anos" :key="a" :value="a">{{ a }}</option>
        </select>
      </label>
    </div>
  </div>

  <EstadoLista :carregando="filtros.carregando" :erro="filtros.erro" :vazio="!filtros.itens.length">
    <div class="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-2 lg:grid-cols-3">
      <template v-for="item in filtros.itens" :key="item.id">
        <slot name="card" :item />
      </template>
    </div>
    <div v-if="filtros.temMais" class="flex justify-center pb-6">
      <button
        :disabled="filtros.carregandoMais"
        class="rounded-full border border-border bg-card px-7 py-3 font-semibold shadow-soft transition hover:border-primary hover:text-primary disabled:opacity-60"
        @click="filtros.carregarMais()"
      >
        {{ filtros.carregandoMais ? 'Carregando…' : 'Carregar mais' }}
      </button>
    </div>
  </EstadoLista>
</template>
