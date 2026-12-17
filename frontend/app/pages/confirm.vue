<script setup lang="ts">
const user = useSupabaseUser()
watch(user, () => {
  if (user.value) navigateTo('/')
}, { immediate: true })
</script>

<template>
  <div class="narrow center"><div class="card"><p>Confirming your account, please wait...</p></div></div>
</template>
