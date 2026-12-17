<script setup lang="ts">
const { getAnnouncements } = usePortal()
const { data: announcements, error } = await useAsyncData('announcements', () => getAnnouncements())
const category = ref('All')
const filtered = computed(() => (announcements.value ?? []).filter((a) => category.value === 'All' || a.category === category.value))
</script>

<template>
  <div class="narrow-wide">
    <div class="page-head">
      <div><h1>Announcements</h1><p class="muted">News, events, and advisories from the barangay.</p></div>
      <select v-model="category" aria-label="Filter by category">
        <option value="All">All categories</option>
        <option v-for="c in ANNOUNCEMENT_CATEGORIES" :key="c" :value="c">{{ c }}</option>
      </select>
    </div>
    <p v-if="error" class="alert alert-error">Could not load announcements.</p>
    <AnnouncementCard v-for="a in filtered" :key="a.id" :announcement="a" preview />
    <p v-if="announcements && !filtered.length" class="muted">No announcements in this category yet.</p>
  </div>
</template>
