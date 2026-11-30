<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowUpRight, HeartHandshake, UsersRound } from 'lucide-vue-next'
import PageHeader from '@/components/site/PageHeader.vue'
import EstadoLista from '@/components/site/EstadoLista.vue'
import GaleriaFotos from '@/components/site/GaleriaFotos.vue'
import ImagemProporcional from '@/components/site/ImagemProporcional.vue'
import ListaAcoes from '@/components/site/ListaAcoes.vue'
import { useConfig, useLista } from '@/composables/useConteudo'
import { extensaoPadrao } from '@/services/padroes'
import { proporcaoImagem } from '@/admin/secoes'
import { textoPlano } from '@/utils/format'

const extensaoConfig = useConfig('extensao', extensaoPadrao)
const { itens: programas, carregando: carregandoProgramas, erro: erroProgramas } = useLista('programasExtensao')
const { itens: acoes, carregando, erro } = useLista('acoesExtensao')

const nomesProgramas = computed(() => Object.fromEntries(programas.value.map((p) => [p.id, p.titulo])))

// Programa único de antes da coleção programasExtensao (config/extensao): só aparece enquanto
// nenhum programa estiver publicado, para a página não ficar vazia até a migração.
const legado = computed(() => {
  const c = extensaoConfig.value
  if (carregandoProgramas.value || programas.value.length || !c.descricao) return null
  return {
    programa: c.programa ?? '',
    imagemUrl: c.imagemUrl ?? '',
    paragrafos: c.descricao.split(/\n\s*\n/).filter((p) => p.trim()),
    indicadores: c.indicadores ?? [],
    galeria: Array.isArray(c.galeria) ? c.galeria : [],
  }
})
</script>

<template>
  <PageHeader eyebrow="Extensão" title="A universidade junto à comunidade" :description="extensaoConfig.subtitulo" />

  <section v-if="programas.length || carregandoProgramas || erroProgramas" class="mx-auto max-w-6xl px-4 py-16">
    <h2 class="mb-6 text-2xl font-extrabold">Programas</h2>
    <EstadoLista :carregando="carregandoProgramas" :erro="erroProgramas" :vazio="false">
      <ul class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <li v-for="p in programas" :key="p.id">
          <RouterLink
            :to="`/extensao/programas/${p.id}`"
            class="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition hover:-translate-y-1 hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <div class="grid aspect-[3/2] place-items-center overflow-hidden bg-secondary">
              <ImagemProporcional
                v-if="p.imagemUrl"
                :src="p.imagemUrl"
                :proporcao="proporcaoImagem('programasExtensao')"
                :largura="800"
                class="h-full transition duration-500 group-hover:scale-105"
              />
              <HeartHandshake v-else :size="48" :stroke-width="1.4" class="text-primary/60" />
            </div>
            <div class="flex flex-1 flex-col p-6">
              <h3 class="text-lg leading-snug font-bold transition group-hover:text-primary">{{ p.titulo }}</h3>
              <p v-if="p.coordenadores?.length" class="mt-2 flex gap-1.5 text-sm text-muted-foreground">
                <UsersRound :size="16" class="mt-0.5 shrink-0" />
                <span>{{ p.coordenadores.join(', ') }}</span>
              </p>
              <p class="mt-3 line-clamp-3 flex-1 text-sm text-muted-foreground">{{ textoPlano(p.descricao) }}</p>
              <span class="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                Conhecer o programa <ArrowUpRight :size="16" />
              </span>
            </div>
          </RouterLink>
        </li>
      </ul>
    </EstadoLista>
  </section>

  <template v-else-if="legado">
    <section class="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2">
      <ImagemProporcional v-if="legado.imagemUrl" :src="legado.imagemUrl" :proporcao="3 / 2" alt="Estudantes em atividade de extensão" class="rounded-3xl shadow-lift" />
      <div>
        <h2 class="text-3xl font-extrabold">Sobre o programa</h2>
        <p v-if="legado.programa" class="mt-3 font-semibold text-primary">{{ legado.programa }}</p>
        <p v-for="(p, i) in legado.paragrafos" :key="i" class="mt-4 leading-relaxed whitespace-pre-line text-muted-foreground">{{ p }}</p>
        <div v-if="legado.indicadores.length" class="mt-8 grid grid-cols-3 gap-4">
          <div v-for="ind in legado.indicadores" :key="ind.rotulo" class="rounded-2xl bg-secondary p-4">
            <p class="text-2xl font-extrabold text-primary">{{ ind.valor }}</p>
            <p class="text-xs text-muted-foreground">{{ ind.rotulo }}</p>
          </div>
        </div>
      </div>
    </section>
    <section v-if="legado.galeria.length" class="mx-auto max-w-6xl px-4 pb-8">
      <h2 class="mb-6 text-2xl font-extrabold">Fotos do programa</h2>
      <GaleriaFotos :fotos="legado.galeria" titulo="Programa de extensão" />
    </section>
  </template>

  <section class="mx-auto max-w-6xl px-4 py-8">
    <h2 class="mb-6 text-2xl font-extrabold">Ações recentes</h2>
    <EstadoLista :carregando :erro :vazio="!acoes.length">
      <ListaAcoes :acoes :programas="nomesProgramas" />
    </EstadoLista>
  </section>
</template>
