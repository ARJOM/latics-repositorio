<script setup lang="ts">
import { ref } from 'vue'
import BotaoAcessarArtigo from '@/components/site/BotaoAcessarArtigo.vue'
import ContentCard from '@/components/site/ContentCard.vue'
import ContentListPage from '@/components/site/ContentListPage.vue'
import { paginarNoNavegador, useContentFilters } from '@/composables/useContentFilters'
import { listarAtivos } from '@/services/conteudo'
import { linkExterno } from '@/utils/format'

// Poucos artigos: carrega todos uma vez e busca/filtra/pagina no navegador. O filtro de ano só
// oferece anos que têm artigos.
const anos = ref<number[]>([])
const filtros = useContentFilters(
  paginarNoNavegador(
    async () => {
      const artigos = await listarAtivos('artigos')
      anos.value = [...new Set(artigos.map((a) => a.ano))].sort((a, b) => b - a)
      return artigos
    },
    { titulo: (a) => a.titulo, ano: (a) => a.ano },
  ),
  'artigos',
)
</script>

<template>
  <ContentListPage
    eyebrow="Artigos acadêmicos"
    title="Produção científica"
    description="Artigos publicados pela equipe em periódicos nacionais e internacionais."
    exemplo-busca="hanseníase"
    :anos
    :filtros
  >
    <template #card="{ item: a }">
      <ContentCard
        :to="`/artigos/${a.id}`"
        :titulo="a.titulo"
        :tag="a.categoria"
        :data="String(a.ano)"
        :subtitulo="a.periodico"
        :resumo="a.resumo"
        :rodape="a.autores"
      >
        <template v-if="linkExterno(a.link)" #acao>
          <BotaoAcessarArtigo :id="a.id" :titulo="a.titulo" :link="a.link" />
        </template>
      </ContentCard>
    </template>
  </ContentListPage>
</template>
