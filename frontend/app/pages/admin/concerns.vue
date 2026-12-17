<script setup lang="ts">
definePageMeta({ middleware: 'admin' })
const { getConcerns, updateConcern } = usePortal()
const { data: concerns, error, refresh } = await useAsyncData('admin-concerns', () => getConcerns())
const filter = ref('Open')
const filtered = computed(() => (concerns.value ?? []).filter((c) => filter.value === 'All' || c.status === filter.value))
const drafts = reactive<Record<number, { status: string; reply: string }>>({})
watch(concerns, (list) => {
  for (const c of list ?? []) drafts[c.id] = { status: c.status, reply: c.admin_reply ?? '' }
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
    await updateConcern(id, { status: draft.status, admin_reply: draft.reply.trim() || null })
    message.value = `Concern #${id} updated.`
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
    <div class="page-head"><div><h1>Concerns and Reports</h1><p class="muted">Reply and update resident concerns.</p></div>
      <select v-model="filter" aria-label="Filter by status"><option value="All">All statuses</option><option v-for="s in CONCERN_STATUSES" :key="s" :value="s">{{ s }}</option></select>
    </div>
    <p v-if="error" class="alert alert-error">Could not load concerns.</p>
    <p v-if="message" class="alert alert-success">{{ message }}</p>
    <p v-if="errorMessage" class="alert alert-error">{{ errorMessage }}</p>
    <p v-if="concerns && !filtered.length" class="muted">No concerns with this status.</p>
    <div v-for="c in filtered" :key="c.id" class="card admin-item">
      <div class="item-head"><div><strong>#{{ c.id }} &middot; {{ c.subject }}</strong><div class="muted small">{{ c.category }}<span v-if="c.location"> &middot; {{ c.location }}</span> &middot; {{ formatDate(c.created_at) }}</div></div><StatusBadge :status="c.status" /></div>
      <div class="resident-info small"><strong>{{ c.profiles?.full_name || 'Unknown resident' }}</strong><span v-if="c.profiles?.purok"> &middot; {{ c.profiles.purok }}</span><span v-if="c.profiles?.contact_number"> &middot; {{ c.profiles.contact_number }}</span></div>
      <p class="item-text">{{ c.details }}</p>
      <div v-if="drafts[c.id]" class="admin-form admin-form-stack">
        <textarea v-model="drafts[c.id]!.reply" rows="2" placeholder="Reply to the resident" />
        <div class="admin-form"><select v-model="drafts[c.id]!.status"><option v-for="s in CONCERN_STATUSES" :key="s" :value="s">{{ s }}</option></select><button class="btn btn-small" :disabled="savingId === c.id" @click="save(c.id)">{{ savingId === c.id ? 'Saving...' : 'Save' }}</button></div>
      </div>
    </div>
  </div>
</template>
