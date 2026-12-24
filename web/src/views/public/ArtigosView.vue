<script setup lang="ts">
import { ref, watch } from 'vue'
import BotaoAcessarArtigo from '@/components/site/BotaoAcessarArtigo.vue'
import ContentCard from '@/components/site/ContentCard.vue'
import ContentListPage from '@/components/site/ContentListPage.vue'
import { paginarNoNavegador, useContentFilters } from '@/composables/useContentFilters'
import { listarAtivos } from '@/services/conteudo'
import { agruparNomes } from '@/utils/busca'
import { linkExterno } from '@/utils/format'

// Poucas publicações: carrega todas uma vez e busca/filtra/pagina no navegador. Os filtros só
// oferecem anos e orientadores que têm publicações.
const anos = ref<number[]>([])
const orientadores = ref<ReturnType<typeof agruparNomes>>([])
const filtros = useContentFilters(
  paginarNoNavegador(
    async () => {
      const artigos = await listarAtivos('artigos')
      anos.value = [...new Set(artigos.map((a) => a.ano))].sort((a, b) => b - a)
      orientadores.value = agruparNomes(artigos.flatMap((a) => a.orientadores ?? []))
      return artigos
    },
    { titulo: (a) => a.titulo, orientadores: (a) => a.orientadores ?? [], ano: (a) => a.ano },
  ),
  'artigos',
)
// Link antigo com um orientador que não está mais em nenhuma publicação: volta para "todos" em vez de lista vazia.
watch(orientadores, (opcoes) => {
  if (!opcoes.some((o) => o.valor === filtros.orientador)) filtros.orientador = ''
})
</script>

<template>
  <ContentListPage
    title="Produção científica"
    description="Artigos, livros, capítulos e trabalhos publicados em eventos científicos."
    exemplo-busca="hanseníase"
    :orientadores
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
