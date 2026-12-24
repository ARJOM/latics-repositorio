<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, ExternalLink } from 'lucide-vue-next'
import EmbedViewer from '@/components/site/EmbedViewer.vue'
import EstadoLista from '@/components/site/EstadoLista.vue'
import ImagemProporcional from '@/components/site/ImagemProporcional.vue'
import NotFoundView from './NotFoundView.vue'
import { useDocumento } from '@/composables/useConteudo'
import { proporcaoImagem } from '@/admin/secoes'
import { definirSeo } from '@/seo'
import { registrarVisualizacao } from '@/services/estatisticas'
import { linkExterno, paragrafos } from '@/utils/format'

const route = useRoute()
const { item: tec, carregando, erro } = useDocumento('tecnologias', computed(() => route.params.id as string))

// Campos opcionais da ficha: só os preenchidos aparecem.
const dados = computed(() =>
  [
    { rotulo: 'Eixo temático', valor: tec.value?.eixoTematico },
    { rotulo: 'Público-alvo', valor: tec.value?.publicoAlvo },
    { rotulo: 'Formato', valor: tec.value?.formato },
    { rotulo: 'Ambiente de aplicação', valor: tec.value?.ambiente },
  ].filter((d) => d.valor),
)

watch(tec, (t) => {
  if (!t) return
  definirSeo({ titulo: `${t.titulo} — LATICS`, descricao: t.texto, imagem: t.imagemUrl })
  registrarVisualizacao('tecnologias', t.id)
})
</script>

<template>
  <EstadoLista :carregando :erro :vazio="false">
    <NotFoundView v-if="!tec" />
    <template v-else>
      <section class="border-b border-border bg-secondary/50">
        <div class="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
          <div>
            <RouterLink to="/tecnologias" class="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary">
              <ArrowLeft :size="16" /> Repositório de tecnologias
            </RouterLink>
            <span class="mt-6 block w-fit rounded-full bg-card px-3 py-1 text-xs font-semibold text-primary">{{ tec.tag }}</span>
            <h1 class="mt-4 text-4xl font-extrabold md:text-5xl">{{ tec.titulo }}</h1>
            <p v-if="tec.subtitulo" class="mt-3 text-lg text-muted-foreground">{{ tec.subtitulo }}</p>
            <div v-if="tec.autores?.length || tec.orientadores?.length" class="mt-6 space-y-2 leading-relaxed text-muted-foreground">
              <p v-if="tec.autores?.length"><span class="font-semibold text-foreground">Autoria:</span> {{ tec.autores.join(', ') }}</p>
              <p v-if="tec.orientadores?.length"><span class="font-semibold text-foreground">Orientação:</span> {{ tec.orientadores.join(', ') }}</p>
            </div>
            <a
              v-if="linkExterno(tec.url)"
              :href="tec.url"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`Acessar tecnologia: ${tec.titulo} (abre em nova aba)`"
              class="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-lift transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Acessar tecnologia <ExternalLink :size="18" />
            </a>
          </div>
          <ImagemProporcional :src="tec.imagemUrl" :proporcao="proporcaoImagem('tecnologias')" carregamento="eager" class="rounded-3xl shadow-lift" />
        </div>
      </section>
      <section class="mx-auto max-w-6xl px-4 pt-14">
        <h2 class="text-2xl font-extrabold">Sobre a tecnologia</h2>
        <div class="mt-4 max-w-3xl space-y-4 leading-relaxed text-foreground/90">
          <p v-for="(p, i) in paragrafos(tec.texto)" :key="i" class="whitespace-pre-line">{{ p }}</p>
        </div>
        <dl v-if="dados.length" class="mt-8 grid gap-6 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="d in dados" :key="d.rotulo">
            <dt class="text-sm text-muted-foreground">{{ d.rotulo }}</dt>
            <dd class="mt-1 font-semibold">{{ d.valor }}</dd>
          </div>
        </dl>
      </section>
      <section class="mx-auto max-w-6xl px-4 py-14">
        <EmbedViewer v-if="tec.url" :url="tec.url" :tipo="tec.tipo" :titulo="tec.titulo" />
        <p v-else class="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
          O acesso a esta tecnologia ainda não está disponível.
        </p>
      </section>
    </template>
  </EstadoLista>
</template>
