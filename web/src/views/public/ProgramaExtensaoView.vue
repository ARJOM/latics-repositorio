<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, UsersRound } from 'lucide-vue-next'
import EstadoLista from '@/components/site/EstadoLista.vue'
import GaleriaFotos from '@/components/site/GaleriaFotos.vue'
import ImagemProporcional from '@/components/site/ImagemProporcional.vue'
import ListaAcoes from '@/components/site/ListaAcoes.vue'
import NotFoundView from './NotFoundView.vue'
import { useDocumento, useLista } from '@/composables/useConteudo'
import { proporcaoImagem } from '@/admin/secoes'
import { definirSeo } from '@/seo'
import { renderizarMarkdown } from '@/utils/markdown'
import { textoPlano } from '@/utils/format'

const route = useRoute()
const id = computed(() => route.params.id as string)
const { item: programa, carregando, erro } = useDocumento('programasExtensao', id)
// Poucas ações no total: filtra as do programa no navegador (evita um índice só para isso).
const { itens: todasAcoes, carregando: carregandoAcoes, erro: erroAcoes } = useLista('acoesExtensao')
const acoes = computed(() => todasAcoes.value.filter((a) => a.programaId === id.value))

const corpo = computed(() => (programa.value?.descricao ? renderizarMarkdown(programa.value.descricao) : ''))
const galeria = computed(() => (Array.isArray(programa.value?.galeria) ? programa.value.galeria : []))
const indicadores = computed(() => programa.value?.indicadores?.filter((i) => i.valor || i.rotulo) ?? [])

watch(programa, (p) => {
  if (!p) return
  definirSeo({ titulo: `${p.titulo} — LATICS`, descricao: textoPlano(p.descricao) || p.titulo, imagem: p.imagemUrl || galeria.value[0] })
})
</script>

<template>
  <EstadoLista :carregando :erro :vazio="false">
    <NotFoundView v-if="!programa" />
    <template v-else>
      <section class="border-b border-border bg-secondary/50">
        <div :class="['mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:py-20', programa.imagemUrl && 'md:grid-cols-2']">
          <div>
            <RouterLink to="/extensao" class="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary">
              <ArrowLeft :size="16" /> Extensão
            </RouterLink>
            <p class="mt-6 text-xs font-semibold tracking-widest text-primary uppercase">Programa de extensão</p>
            <h1 class="mt-3 text-3xl leading-tight font-extrabold md:text-5xl">{{ programa.titulo }}</h1>
            <div v-if="programa.coordenadores?.length" class="mt-6 flex gap-2 text-muted-foreground">
              <UsersRound :size="18" class="mt-0.5 shrink-0" />
              <p>
                <span class="font-semibold text-foreground">Coordenação:</span>
                {{ programa.coordenadores.join(', ') }}
              </p>
            </div>
          </div>
          <ImagemProporcional
            v-if="programa.imagemUrl"
            :src="programa.imagemUrl"
            :proporcao="proporcaoImagem('programasExtensao')"
            :alt="programa.titulo"
            carregamento="eager"
            class="rounded-3xl shadow-lift"
          />
        </div>
      </section>

      <div v-if="corpo" class="conteudo-markdown mx-auto max-w-3xl px-4 pt-14" v-html="corpo" />

      <section v-if="indicadores.length" class="mx-auto max-w-3xl px-4 pt-10">
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div v-for="ind in indicadores" :key="ind.rotulo + ind.valor" class="rounded-2xl bg-secondary p-4">
            <p class="text-2xl font-extrabold text-primary">{{ ind.valor }}</p>
            <p class="text-xs text-muted-foreground">{{ ind.rotulo }}</p>
          </div>
        </div>
      </section>

      <section v-if="galeria.length" class="mx-auto max-w-6xl px-4 pt-14">
        <h2 class="mb-6 text-2xl font-extrabold">Fotos</h2>
        <GaleriaFotos :fotos="galeria" :titulo="programa.titulo" />
      </section>

      <section class="mx-auto max-w-6xl px-4 py-14">
        <h2 class="mb-6 text-2xl font-extrabold">Ações do programa</h2>
        <EstadoLista :carregando="carregandoAcoes" :erro="erroAcoes" :vazio="false">
          <ListaAcoes v-if="acoes.length" :acoes />
          <p v-else class="rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">
            As ações deste programa serão publicadas em breve.
          </p>
        </EstadoLista>
      </section>
    </template>
  </EstadoLista>
</template>
