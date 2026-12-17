<script setup lang="ts">
const { getRequests, addRequest, cancelRequest } = usePortal()
const user = useSupabaseUser()
const { data: requests, error, refresh } = await useAsyncData('my-requests', () => getRequests(user.value?.sub))
const form = reactive({ document_type: DOCUMENT_TYPES[0] ?? '', purpose: '' })
const saving = ref(false)
const message = ref('')
const errorMessage = ref('')

async function submit() {
  saving.value = true
  message.value = ''
  errorMessage.value = ''
  try {
    await addRequest({ document_type: form.document_type, purpose: form.purpose.trim() })
    message.value = 'Request sent! You can track its status below.'
    form.purpose = ''
    await refresh()
  } catch (e: any) {
    errorMessage.value = e?.message ?? 'Something went wrong.'
  } finally {
    saving.value = false
  }
}

async function cancel(id: number) {
  if (!confirm('Cancel this request?')) return
  try {
    await cancelRequest(id)
    await refresh()
  } catch (e: any) {
    errorMessage.value = e?.message ?? 'Could not cancel the request.'
  }
}
</script>

<template>
  <div>
    <div class="page-head"><div><h1>Document Requests</h1><p class="muted">Request a barangay document and track its status.</p></div></div>
    <div class="grid-2">
      <section class="card">
        <h2>New request</h2>
        <form class="form" @submit.prevent="submit">
          <label>Document<select v-model="form.document_type" required><option v-for="d in DOCUMENT_TYPES" :key="d" :value="d">{{ d }}</option></select></label>
          <label>Purpose<input v-model="form.purpose" required maxlength="200" placeholder="e.g. Employment" /></label>
          <button class="btn" type="submit" :disabled="saving">{{ saving ? 'Sending...' : 'Submit request' }}</button>
          <p v-if="message" class="alert alert-success">{{ message }}</p>
          <p v-if="errorMessage" class="alert alert-error">{{ errorMessage }}</p>
        </form>
      </section>
      <section class="card">
        <h2>My requests</h2>
        <p v-if="error" class="alert alert-error">Could not load your requests.</p>
        <p v-if="requests && !requests.length" class="muted">You have no requests yet.</p>
        <div v-for="r in requests" :key="r.id" class="item">
          <div class="item-head"><strong>{{ r.document_type }}</strong><StatusBadge :status="r.status" /></div>
          <div class="muted small">Purpose: {{ r.purpose }}</div>
          <div class="muted small">Requested {{ formatDate(r.created_at) }}</div>
          <p v-if="r.remarks" class="remarks"><strong>Barangay:</strong> {{ r.remarks }}</p>
          <button v-if="r.status === 'Pending'" class="btn btn-small btn-outline" @click="cancel(r.id)">Cancel request</button>
        </div>
      </section>
    </div>
  </div>
</template>
