<script setup lang="ts">
const user = useSupabaseUser()
const supabase = useSupabaseClient()
const { profile, isAdmin, loadProfile, clearProfile } = useProfile()
const { barangay } = useAppConfig()

watch(user, () => loadProfile(), { immediate: true })

async function logout() {
  await supabase.auth.signOut()
  clearProfile()
  await navigateTo('/')
}
</script>

<template>
  <div class="app">
    <header class="topbar">
      <div class="container topbar-inner">
        <NuxtLink to="/" class="logo">
          <span class="logo-mark">BC</span>
          <span>Barangay Connectivity<small>{{ barangay.name }}</small></span>
        </NuxtLink>
        <nav class="nav">
          <NuxtLink to="/">Home</NuxtLink>
          <NuxtLink to="/announcements">Announcements</NuxtLink>
          <template v-if="user">
            <NuxtLink to="/requests">My Requests</NuxtLink>
            <NuxtLink to="/concerns">My Concerns</NuxtLink>
            <NuxtLink v-if="isAdmin" to="/admin" class="admin-link">Admin</NuxtLink>
            <NuxtLink to="/profile" class="user-name">{{ profile?.full_name || user.email }}</NuxtLink>
            <button class="btn btn-small btn-light" @click="logout">Log out</button>
          </template>
          <NuxtLink v-else to="/login" class="btn btn-small btn-light">Log in</NuxtLink>
        </nav>
      </div>
    </header>
    <main class="container main"><slot /></main>
    <footer class="footer">
      <div class="container">{{ barangay.name }}, {{ barangay.location }} &middot; Barangay Connectivity</div>
    </footer>
  </div>
</template>
