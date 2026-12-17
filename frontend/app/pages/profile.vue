<script setup lang="ts">
const { profile, loadProfile } = useProfile()
const { updateProfile } = usePortal()
await loadProfile()

const form = reactive({
  full_name: profile.value?.full_name ?? '',
  purok: profile.value?.purok ?? '',
  address: profile.value?.address ?? '',
  contact_number: profile.value?.contact_number ?? ''
})
const saving = ref(false)
const message = ref('')
const errorMessage = ref('')

async function save() {
  if (!profile.value) return
  saving.value = true
  message.value = ''
  errorMessage.value = ''
  try {
    await updateProfile(profile.value.id, {
      full_name: form.full_name.trim(),
      purok: form.purok.trim() || null,
      address: form.address.trim() || null,
      contact_number: form.contact_number.trim() || null
    })
    await loadProfile(true)
    message.value = 'Profile saved.'
  } catch (e: any) {
    errorMessage.value = e?.message ?? 'Something went wrong.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="narrow">
    <h1>My Profile</h1>
    <p class="muted">The barangay uses these details to process your requests and contact you.</p>
    <p v-if="!profile" class="alert alert-error">Could not load your profile.</p>
    <form v-else class="card form" @submit.prevent="save">
      <label>Email<input :value="profile.email" disabled /></label>
      <label>Full name<input v-model="form.full_name" required /></label>
      <label>Purok / Zone<input v-model="form.purok" placeholder="e.g. Purok 3" /></label>
      <label>Home address<input v-model="form.address" placeholder="House no., street" /></label>
      <label>Contact number<input v-model="form.contact_number" type="tel" placeholder="09XX XXX XXXX" /></label>
      <button class="btn" type="submit" :disabled="saving">{{ saving ? 'Saving...' : 'Save profile' }}</button>
      <p v-if="message" class="alert alert-success">{{ message }}</p>
      <p v-if="errorMessage" class="alert alert-error">{{ errorMessage }}</p>
    </form>
  </div>
</template>
