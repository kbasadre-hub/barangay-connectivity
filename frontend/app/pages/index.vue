<script setup lang="ts">
const { barangay } = useAppConfig()
const user = useSupabaseUser()
const { getAnnouncements } = usePortal()
const { data: announcements, error } = await useAsyncData('home-announcements', () => getAnnouncements(3))
</script>

<template>
  <div>
    <section class="hero">
      <p class="hero-kicker">Welcome to</p>
      <h1>{{ barangay.name }}</h1>
      <p class="hero-text">Request barangay documents, report concerns, and get the latest announcements online.</p>
      <div class="hero-actions">
        <NuxtLink to="/requests" class="btn">Request a Document</NuxtLink>
        <NuxtLink to="/concerns" class="btn btn-outline">Report a Concern</NuxtLink>
      </div>
      <p v-if="!user" class="small hero-note">New here? <NuxtLink to="/login">Create a resident account</NuxtLink></p>
    </section>
    <div class="grid-main">
      <section>
        <div class="section-head"><h2>Latest Announcements</h2><NuxtLink to="/announcements" class="small">View all &rarr;</NuxtLink></div>
        <p v-if="error" class="alert alert-error">Could not load announcements.</p>
        <AnnouncementCard v-for="a in announcements" :key="a.id" :announcement="a" preview />
        <p v-if="announcements && !announcements.length" class="muted">No announcements yet.</p>
      </section>
      <aside>
        <section class="card"><h2>Office Hours</h2><p>{{ barangay.officeHours }}</p><p class="muted small">{{ barangay.address }}</p></section>
        <section class="card"><h2>Hotlines</h2><ul class="plain-list"><li v-for="h in barangay.hotlines" :key="h.label"><span>{{ h.label }}</span><strong>{{ h.number }}</strong></li></ul></section>
        <section class="card"><h2>Barangay Officials</h2><ul class="plain-list"><li v-for="o in barangay.officials" :key="o.name"><span class="muted">{{ o.position }}</span><span>{{ o.name }}</span></li></ul></section>
      </aside>
    </div>
  </div>
</template>
