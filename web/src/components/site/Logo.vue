<script setup lang="ts">
import { SIGLA, SLOGAN } from '@/marca'

// Em espaços estreitos (sidebar do painel) o slogan só quebra entre os blocos, nunca no meio de "Tecnologias em Saúde".
const slogan = SLOGAN.split(' • ')
  .map((parte) => parte.replaceAll(' ', ' '))
  .join(' • ')
</script>

<template>
  <span class="flex items-center gap-2.5">
    <span class="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-white shadow-soft">
      <img src="/logos/latics-arvore.png" alt="" width="40" height="42" class="h-10 w-auto" />
    </span>
    <span class="leading-tight">
      <span class="block text-lg font-extrabold tracking-tight">{{ SIGLA }}</span>
      <span class="block text-[11px] font-medium text-balance text-muted-foreground">{{ slogan }}</span>
    </span>
  </span>
</template>
