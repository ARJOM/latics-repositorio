<script setup lang="ts">
defineProps<{ size?: number }>()
</script>

<!-- Selo "iD" do ORCID (círculo verde com as letras). -->
<template>
  <svg :width="size ?? 16" :height="size ?? 16" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="#A6CE39" />
    <path fill="#fff" d="M7 7.2h1.6v9.6H7zM7.8 4.7a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM10.2 7.2h3.3c3.1 0 4.6 2.2 4.6 4.8 0 2.8-1.9 4.8-4.6 4.8h-3.3Zm1.6 1.4v6.8h1.6c2.3 0 3.1-1.7 3.1-3.4 0-1.8-1-3.4-3.1-3.4Z" />
  </svg>
</template>
