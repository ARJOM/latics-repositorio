<script setup lang="ts">
import { ref } from 'vue'
import { Play } from 'lucide-vue-next'
import AbasPagina from '@/components/site/AbasPagina.vue'
import ContentListPage from '@/components/site/ContentListPage.vue'
import VideoModal from '@/components/site/VideoModal.vue'
import { paginarNoNavegador, useContentFilters } from '@/composables/useContentFilters'
import { divulgacao } from '@/divulgacao'
import { listarAtivos } from '@/services/conteudo'
import type { Video } from '@/types'
import { idYoutube, miniaturaYoutube } from '@/utils/youtube'

// Vêm todos de uma vez, na ordem manual do painel; a busca e as páginas ficam no navegador.
const filtros = useContentFilters(paginarNoNavegador(() => listarAtivos('videos'), { titulo: (v) => v.titulo }), 'vídeos')
const aberto = ref<Video | null>(null)
</script>

<template>
  <ContentListPage :title="divulgacao.titulo" :description="divulgacao.descricao" exemplo-busca="idoso" :filtros>
    <template #abas><AbasPagina :abas="divulgacao.abas" :rotulo="divulgacao.titulo" /></template>
    <template #card="{ item: v }">
      <button
        type="button"
        class="group self-start text-left disabled:cursor-default"
        :disabled="!idYoutube(v.youtubeUrl)"
        :aria-label="`Assistir: ${v.titulo}`"
        @click="aberto = v"
      >
        <div class="relative aspect-video overflow-hidden rounded-2xl bg-navy shadow-soft">
          <img
            v-if="idYoutube(v.youtubeUrl)"
            :src="miniaturaYoutube(idYoutube(v.youtubeUrl)!)"
            alt=""
            loading="lazy"
            class="absolute inset-0 h-full w-full object-cover"
          />
          <div class="absolute inset-0 bg-brand opacity-60 transition group-hover:opacity-80 group-disabled:opacity-60" />
          <span class="absolute inset-0 m-auto grid h-14 w-14 place-items-center rounded-full bg-card text-primary shadow-lift transition group-hover:scale-110 group-disabled:scale-100">
            <Play :size="22" class="ml-0.5" fill="currentColor" />
          </span>
          <span v-if="v.duracao" class="absolute right-3 bottom-3 rounded-md bg-navy/80 px-2 py-0.5 text-xs font-medium text-navy-foreground">{{ v.duracao }}</span>
        </div>
        <h2 class="mt-3 font-semibold group-hover:text-primary group-disabled:text-foreground">{{ v.titulo }}</h2>
      </button>
    </template>
  </ContentListPage>
  <VideoModal :video="aberto" @fechar="aberto = null" />
</template>
