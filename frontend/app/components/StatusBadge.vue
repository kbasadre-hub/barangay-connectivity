<script setup lang="ts">
defineProps<{ status: string }>()
</script>

<template>
  <span class="status" :class="`status-${slug(status)}`">{{ status }}</span>
</template>
