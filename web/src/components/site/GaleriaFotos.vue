<script setup lang="ts">
import { computed, ref } from 'vue'
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next'

// Grade de fotos; clicar abre a foto ampliada num <dialog> (Esc fecha, setas do teclado navegam).
const props = defineProps<{ fotos: string[]; titulo: string }>()

const dialogo = ref<HTMLDialogElement | null>(null)
const atual = ref(0)
const total = computed(() => props.fotos.length)

function abrir(i: number) {
  atual.value = i
  dialogo.value?.showModal()
}
const fechar = () => dialogo.value?.close()
const ir = (d: number) => (atual.value = (atual.value + d + total.value) % total.value)

function teclado(e: KeyboardEvent) {
  if (e.key === 'ArrowLeft') ir(-1)
  else if (e.key === 'ArrowRight') ir(1)
}
function clicouFundo(e: MouseEvent) {
  if (e.target === dialogo.value) fechar()
}
</script>

<template>
  <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
    <li v-for="(foto, i) in fotos" :key="foto">
      <button
        type="button"
        class="group block w-full overflow-hidden rounded-2xl bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        :aria-label="`Ampliar foto ${i + 1} de ${total}: ${titulo}`"
        @click="abrir(i)"
      >
        <img :src="foto" alt="" loading="lazy" decoding="async" class="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
      </button>
    </li>
  </ul>

  <dialog
    ref="dialogo"
    class="m-auto w-[min(1100px,calc(100vw-2rem))] max-w-none bg-transparent p-0 text-navy-foreground backdrop:bg-navy/85 backdrop:backdrop-blur-sm"
    :aria-label="`${titulo} — foto ${atual + 1} de ${total}`"
    @click="clicouFundo"
    @keydown="teclado"
  >
    <div class="relative">
      <img v-if="fotos[atual]" :src="fotos[atual]" :alt="`${titulo} — foto ${atual + 1} de ${total}`" class="mx-auto max-h-[80vh] w-auto rounded-2xl object-contain" />
      <div class="mt-3 flex items-center justify-between gap-4">
        <span class="text-sm" aria-live="polite">{{ atual + 1 }} / {{ total }}</span>
        <div class="flex gap-2">
          <template v-if="total > 1">
            <button type="button" class="grid h-10 w-10 place-items-center rounded-full bg-navy-foreground/15 transition hover:bg-primary" aria-label="Foto anterior" @click="ir(-1)">
              <ChevronLeft :size="20" />
            </button>
            <button type="button" class="grid h-10 w-10 place-items-center rounded-full bg-navy-foreground/15 transition hover:bg-primary" aria-label="Próxima foto" @click="ir(1)">
              <ChevronRight :size="20" />
            </button>
          </template>
          <button type="button" class="grid h-10 w-10 place-items-center rounded-full bg-navy-foreground/15 transition hover:bg-primary" aria-label="Fechar" @click="fechar">
            <X :size="20" />
          </button>
        </div>
      </div>
    </div>
  </dialog>
</template>
