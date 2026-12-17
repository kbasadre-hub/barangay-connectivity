<script setup lang="ts">
definePageMeta({ middleware: 'admin' })
const { getRequests, updateRequest } = usePortal()
const { data: requests, error, refresh } = await useAsyncData('admin-requests', () => getRequests())
const filter = ref('Pending')
const filtered = computed(() => (requests.value ?? []).filter((r) => filter.value === 'All' || r.status === filter.value))
const drafts = reactive<Record<number, { status: string; remarks: string }>>({})
watch(requests, (list) => {
  for (const r of list ?? []) drafts[r.id] = { status: r.status, remarks: r.remarks ?? '' }
}, { immediate: true })
const savingId = ref<number | null>(null)
const message = ref('')
const errorMessage = ref('')

async function save(id: number) {
  const draft = drafts[id]
  if (!draft) return
  savingId.value = id
  message.value = ''
  errorMessage.value = ''
  try {
    await updateRequest(id, { status: draft.status, remarks: draft.remarks.trim() || null })
    message.value = `Request #${id} updated.`
    await refresh()
  } catch (e: any) {
    errorMessage.value = e?.message ?? 'Could not save.'
  } finally {
    savingId.value = null
  }
}
</script>

<template>
  <div>
    <NuxtLink to="/admin" class="small">&larr; Admin dashboard</NuxtLink>
    <div class="page-head"><div><h1>Document Requests</h1><p class="muted">Update status and pickup notes.</p></div>
      <select v-model="filter" aria-label="Filter by status"><option value="All">All statuses</option><option v-for="s in REQUEST_STATUSES" :key="s" :value="s">{{ s }}</option></select>
    </div>
    <p v-if="error" class="alert alert-error">Could not load requests.</p>
    <p v-if="message" class="alert alert-success">{{ message }}</p>
    <p v-if="errorMessage" class="alert alert-error">{{ errorMessage }}</p>
    <p v-if="requests && !filtered.length" class="muted">No requests with this status.</p>
    <div v-for="r in filtered" :key="r.id" class="card admin-item">
      <div class="item-head"><div><strong>#{{ r.id }} &middot; {{ r.document_type }}</strong><div class="muted small">Requested {{ formatDate(r.created_at) }}</div></div><StatusBadge :status="r.status" /></div>
      <div class="resident-info small"><strong>{{ r.profiles?.full_name || 'Unknown resident' }}</strong><span v-if="r.profiles?.purok"> &middot; {{ r.profiles.purok }}</span><span v-if="r.profiles?.contact_number"> &middot; {{ r.profiles.contact_number }}</span><span v-if="r.profiles?.email"> &middot; {{ r.profiles.email }}</span></div>
      <p class="item-text">Purpose: {{ r.purpose }}</p>
      <div v-if="drafts[r.id]" class="admin-form">
        <select v-model="drafts[r.id]!.status"><option v-for="s in REQUEST_STATUSES" :key="s" :value="s">{{ s }}</option></select>
        <input v-model="drafts[r.id]!.remarks" placeholder="Remarks for the resident (optional)" />
        <button class="btn btn-small" :disabled="savingId === r.id" @click="save(r.id)">{{ savingId === r.id ? 'Saving...' : 'Save' }}</button>
      </div>
    </div>
  </div>
</template>
