<script setup lang="ts">
import ContentCard from '@/components/site/ContentCard.vue'
import ContentListPage from '@/components/site/ContentListPage.vue'
import { useContentFilters } from '@/composables/useContentFilters'
import { listarPorData } from '@/services/conteudo'
import { mesAno } from '@/utils/format'

const filtros = useContentFilters((o: Parameters<typeof listarPorData>[1]) => listarPorData('noticias', o), 'notícias')
// A seção começou em 2025: o filtro vai do ano atual até lá.
const anos = Array.from({ length: new Date().getFullYear() - 2024 }, (_, i) => new Date().getFullYear() - i)
</script>

<template>
  <ContentListPage
    eyebrow="Notícias"
    title="Acontece no LATICS"
    description="Eventos, publicações, ações de extensão e novidades da equipe."
    exemplo-busca="evento"
    :anos
    :filtros
  >
    <template #card="{ item: n }">
      <ContentCard :to="`/noticias/${n.id}`" :titulo="n.titulo" :data="mesAno(n.data)" :resumo="n.resumo" :rodape="n.autor" :imagem="n.imagemUrl" com-imagem />
    </template>
  </ContentListPage>
</template>
