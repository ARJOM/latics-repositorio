<script setup lang="ts">
import ContentCard from '@/components/site/ContentCard.vue'
import ContentListPage from '@/components/site/ContentListPage.vue'
import { useContentFilters } from '@/composables/useContentFilters'
import { listarPorData } from '@/services/conteudo'
import { mesAno } from '@/utils/format'

const filtros = useContentFilters((o: Parameters<typeof listarPorData>[1]) => listarPorData('textos', o), 'textos')
const anos = Array.from({ length: new Date().getFullYear() - 2013 }, (_, i) => new Date().getFullYear() - i)
</script>

<template>
  <ContentListPage
    eyebrow="Textos autorais"
    title="Manuscritos críticos e reflexivos"
    description="Textos de educação em saúde, ensaios, relatos de experiência e textos de opinião escritos pela equipe do LATICS."
    exemplo-busca="hipertensão"
    :anos
    :filtros
  >
    <template #card="{ item: t }">
      <ContentCard :to="`/textos-autorais/${t.id}`" :titulo="t.titulo" :tag="t.categoria" :data="mesAno(t.data)" :resumo="t.resumo" :rodape="t.autor" />
    </template>
  </ContentListPage>
</template>
