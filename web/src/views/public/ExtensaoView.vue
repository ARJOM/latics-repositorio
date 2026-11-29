<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, CalendarDays, HeartHandshake, MapPin } from 'lucide-vue-next'
import PageHeader from '@/components/site/PageHeader.vue'
import EstadoLista from '@/components/site/EstadoLista.vue'
import GaleriaFotos from '@/components/site/GaleriaFotos.vue'
import ImagemProporcional from '@/components/site/ImagemProporcional.vue'
import { useConfig, useLista } from '@/composables/useConteudo'
import { extensaoPadrao } from '@/services/padroes'
import { proporcaoImagem } from '@/admin/secoes'
import { mesAno, textoPlano } from '@/utils/format'

const extensaoConfig = useConfig('extensao', extensaoPadrao)
const galeria = computed(() => (Array.isArray(extensaoConfig.value.galeria) ? extensaoConfig.value.galeria : []))
// Parágrafos separados por linha em branco no painel.
const paragrafos = computed(() => extensaoConfig.value.descricao.split(/\n\s*\n/).filter((p) => p.trim()))

// Ações já vêm da mais recente para a mais antiga; a lista cresce de POR_PAGINA em POR_PAGINA.
const POR_PAGINA = 6
const { itens: acoesExtensao, carregando, erro } = useLista('acoesExtensao')
const visiveis = ref(POR_PAGINA)
const acoesVisiveis = computed(() => acoesExtensao.value.slice(0, visiveis.value))
</script>

<template>
  <PageHeader eyebrow="Extensão" title="A universidade junto à comunidade" :description="extensaoConfig.subtitulo" />
  <section class="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2">
    <ImagemProporcional v-if="extensaoConfig.imagemUrl" :src="extensaoConfig.imagemUrl" :proporcao="proporcaoImagem('extensao')" alt="Estudantes em atividade de extensão" class="rounded-3xl shadow-lift" />
    <div>
      <h2 class="text-3xl font-extrabold">Sobre o programa</h2>
      <p v-if="extensaoConfig.programa" class="mt-3 font-semibold text-primary">{{ extensaoConfig.programa }}</p>
      <p v-for="(p, i) in paragrafos" :key="i" class="mt-4 leading-relaxed whitespace-pre-line text-muted-foreground">{{ p }}</p>
      <div v-if="extensaoConfig.indicadores?.length" class="mt-8 grid grid-cols-3 gap-4">
        <div v-for="ind in extensaoConfig.indicadores" :key="ind.rotulo" class="rounded-2xl bg-secondary p-4">
          <p class="text-2xl font-extrabold text-primary">{{ ind.valor }}</p>
          <p class="text-xs text-muted-foreground">{{ ind.rotulo }}</p>
        </div>
      </div>
    </div>
  </section>
  <section v-if="galeria.length" class="mx-auto max-w-6xl px-4 pb-8">
    <h2 class="mb-6 text-2xl font-extrabold">Fotos do programa</h2>
    <GaleriaFotos :fotos="galeria" titulo="Programa de extensão" />
  </section>
  <section class="mx-auto max-w-6xl px-4 py-8">
    <h2 class="mb-6 text-2xl font-extrabold">Ações recentes</h2>
    <EstadoLista :carregando :erro :vazio="!acoesExtensao.length">
      <ul class="grid gap-4">
        <li v-for="acao in acoesVisiveis" :key="acao.id">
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
              <h3 class="font-bold transition group-hover:text-primary">{{ acao.titulo }}</h3>
              <p v-if="acao.descricao" class="mt-1 line-clamp-2 text-sm text-muted-foreground">{{ textoPlano(acao.descricao) }}</p>
              <div class="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                <span class="flex items-center gap-1.5"><MapPin :size="15" /> {{ acao.local }}</span>
                <span class="flex items-center gap-1.5"><CalendarDays :size="15" /> {{ mesAno(acao.data) }}</span>
              </div>
            </div>
            <ArrowRight :size="20" class="hidden shrink-0 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary sm:block" />
          </RouterLink>
        </li>
      </ul>
      <div v-if="acoesExtensao.length > visiveis" class="mt-8 flex justify-center">
        <button
          type="button"
          class="rounded-full border border-border px-6 py-2.5 font-semibold transition hover:border-primary hover:text-primary"
          @click="visiveis += POR_PAGINA"
        >
          Carregar mais
        </button>
      </div>
    </EstadoLista>
  </section>
</template>
