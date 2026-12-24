<script setup lang="ts">
import { RouterLink } from 'vue-router'

// Abas que são páginas: cada uma é um link para a sua rota, então a busca de uma não passa para a outra.
defineProps<{ abas: { to: string; label: string }[]; rotulo: string }>()
</script>

<template>
  <nav :aria-label="rotulo" class="flex gap-6 border-b border-border">
    <RouterLink
      v-for="a in abas"
      :key="a.to"
      :to="a.to"
      class="-mb-px border-b-2 border-transparent px-1 py-3 font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      exact-active-class="border-b-primary! text-primary!"
    >
      {{ a.label }}
    </RouterLink>
  </nav>
</template>
