<script setup lang="ts">
const { getConcerns, addConcern } = usePortal()
const user = useSupabaseUser()
const { data: concerns, error, refresh } = await useAsyncData('my-concerns', () => getConcerns(user.value?.sub))
const form = reactive({ category: CONCERN_CATEGORIES[0] ?? '', subject: '', details: '', location: '' })
const saving = ref(false)
const message = ref('')
const errorMessage = ref('')

async function submit() {
  saving.value = true
  message.value = ''
  errorMessage.value = ''
  try {
    await addConcern({
      category: form.category,
      subject: form.subject.trim(),
      details: form.details.trim(),
      location: form.location.trim() || null
    })
    message.value = 'Concern sent! The barangay will review it and reply here.'
    Object.assign(form, { subject: '', details: '', location: '' })
    await refresh()
  } catch (e: any) {
    errorMessage.value = e?.message ?? 'Something went wrong.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <div class="page-head"><div><h1>Concerns and Reports</h1><p class="muted">Report community problems to the barangay.</p></div></div>
    <div class="grid-2">
      <section class="card">
        <h2>Report a concern</h2>
        <form class="form" @submit.prevent="submit">
          <label>Category<select v-model="form.category" required><option v-for="c in CONCERN_CATEGORIES" :key="c" :value="c">{{ c }}</option></select></label>
          <label>Subject<input v-model="form.subject" required maxlength="120" /></label>
          <label>Details<textarea v-model="form.details" required rows="5" /></label>
          <label>Location (optional)<input v-model="form.location" placeholder="e.g. Purok 2, near the chapel" /></label>
          <button class="btn" type="submit" :disabled="saving">{{ saving ? 'Sending...' : 'Send concern' }}</button>
          <p v-if="message" class="alert alert-success">{{ message }}</p>
          <p v-if="errorMessage" class="alert alert-error">{{ errorMessage }}</p>
        </form>
      </section>
      <section class="card">
        <h2>My concerns</h2>
        <p v-if="error" class="alert alert-error">Could not load your concerns.</p>
        <p v-if="concerns && !concerns.length" class="muted">You have not reported anything.</p>
        <div v-for="c in concerns" :key="c.id" class="item">
          <div class="item-head"><strong>{{ c.subject }}</strong><StatusBadge :status="c.status" /></div>
          <div class="muted small">{{ c.category }}<span v-if="c.location"> &middot; {{ c.location }}</span> &middot; {{ formatDate(c.created_at) }}</div>
          <p class="item-text">{{ c.details }}</p>
          <p v-if="c.admin_reply" class="remarks"><strong>Barangay reply:</strong> {{ c.admin_reply }}</p>
        </div>
      </section>
    </div>
  </div>
</template>
