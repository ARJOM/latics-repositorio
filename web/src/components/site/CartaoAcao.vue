<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowRight, CalendarDays, HeartHandshake, MapPin } from 'lucide-vue-next'
import ImagemProporcional from './ImagemProporcional.vue'
import type { AcaoExtensao } from '@/types'
import { proporcaoImagem } from '@/admin/secoes'
import { mesAno, textoPlano } from '@/utils/format'

// Linha clicável de uma ação de extensão (lista da página Extensão e da página de cada programa).
defineProps<{ acao: AcaoExtensao; /** Nome do programa, exibido como etiqueta. */ programa?: string }>()
</script>

<template>
  <RouterLink
    :to="`/extensao/${acao.id}`"
    class="group flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:flex-row sm:items-center md:p-5"
  >
    <!-- Sem capa, o ícone só aparece a partir do tablet: no celular ocuparia a largura toda. -->
    <div
      :class="[
        'aspect-[3/2] w-full shrink-0 place-items-center overflow-hidden rounded-xl bg-secondary sm:grid sm:w-36',
        acao.imagemUrl ? 'grid' : 'hidden',
      ]"
    >
      <ImagemProporcional v-if="acao.imagemUrl" :src="acao.imagemUrl" :proporcao="proporcaoImagem('acoesExtensao')" :largura="400" class="h-full" />
      <HeartHandshake v-else :size="32" :stroke-width="1.5" class="text-primary/70" />
    </div>
    <div class="min-w-0 flex-1">
      <span v-if="programa" class="mb-1.5 inline-block max-w-full truncate rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary">{{ programa }}</span>
      <h3 class="font-bold transition group-hover:text-primary">{{ acao.titulo }}</h3>
      <p v-if="acao.descricao" class="mt-1 line-clamp-2 text-sm text-muted-foreground">{{ textoPlano(acao.descricao) }}</p>
      <div class="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <span class="flex items-center gap-1.5"><MapPin :size="15" /> {{ acao.local }}</span>
        <span class="flex items-center gap-1.5"><CalendarDays :size="15" /> {{ mesAno(acao.data) }}</span>
      </div>
    </div>
    <ArrowRight :size="20" class="hidden shrink-0 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary sm:block" />
  </RouterLink>
</template>
