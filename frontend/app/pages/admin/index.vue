<script setup lang="ts">
definePageMeta({ middleware: 'admin' })
const { getAdminStats } = usePortal()
const { data: stats, error } = await useAsyncData('admin-stats', () => getAdminStats())
</script>

<template>
  <div>
    <div class="page-head"><div><h1>Admin Dashboard</h1><p class="muted">Manage requests, concerns, and announcements.</p></div></div>
    <p v-if="error" class="alert alert-error">Could not load the dashboard.</p>
    <div v-if="stats" class="stats-grid">
      <NuxtLink to="/admin/requests" class="card stat"><span class="stat-number">{{ stats.pendingRequests }}</span><span>Pending document requests</span></NuxtLink>
      <NuxtLink to="/admin/requests" class="card stat"><span class="stat-number">{{ stats.readyRequests }}</span><span>Ready for pickup</span></NuxtLink>
      <NuxtLink to="/admin/concerns" class="card stat"><span class="stat-number">{{ stats.openConcerns }}</span><span>Open concerns</span></NuxtLink>
      <div class="card stat"><span class="stat-number">{{ stats.residents }}</span><span>Registered residents</span></div>
      <NuxtLink to="/admin/announcements" class="card stat"><span class="stat-number">{{ stats.announcements }}</span><span>Announcements</span></NuxtLink>
    </div>
    <div class="admin-links">
      <NuxtLink to="/admin/requests" class="btn">Manage Requests</NuxtLink>
      <NuxtLink to="/admin/concerns" class="btn">Manage Concerns</NuxtLink>
      <NuxtLink to="/admin/announcements" class="btn">Manage Announcements</NuxtLink>
    </div>
  </div>
</template>
