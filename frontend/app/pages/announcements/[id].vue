<script setup lang="ts">
const route = useRoute()
const id = Number(route.params.id)
const { getAnnouncement } = usePortal()
const { data: announcement, error } = await useAsyncData(`announcement-${id}`, () => getAnnouncement(id))
</script>

<template>
  <div class="narrow-wide">
    <NuxtLink to="/announcements" class="small">&larr; All announcements</NuxtLink>
    <p v-if="error" class="alert alert-error">Announcement not found.</p>
    <article v-if="announcement" class="card announcement-full">
      <div class="announcement-meta">
        <span class="tag" :class="`tag-${slug(announcement.category)}`">{{ announcement.category }}</span>
        <span class="muted small">Posted {{ formatDate(announcement.created_at) }}</span>
      </div>
      <h1>{{ announcement.title }}</h1>
      <p class="announcement-body">{{ announcement.body }}</p>
    </article>
  </div>
</template>
