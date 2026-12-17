<script setup lang="ts">
import type { Announcement } from '~/composables/usePortal'

const props = defineProps<{ announcement: Announcement; preview?: boolean }>()
const text = computed(() => {
  const body = props.announcement.body
  return props.preview && body.length > 160 ? body.slice(0, 160) + '...' : body
})
</script>

<template>
  <article class="card announcement">
    <div class="announcement-meta">
      <span class="tag" :class="`tag-${slug(announcement.category)}`">{{ announcement.category }}</span>
      <span class="muted small">{{ formatDay(announcement.created_at) }}</span>
    </div>
    <h3><NuxtLink :to="`/announcements/${announcement.id}`">{{ announcement.title }}</NuxtLink></h3>
    <p class="announcement-body">{{ text }}</p>
  </article>
</template>
