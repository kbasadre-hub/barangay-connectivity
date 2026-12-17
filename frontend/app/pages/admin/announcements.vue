<script setup lang="ts">
definePageMeta({ middleware: 'admin' })
const { getAnnouncements, addAnnouncement, setAnnouncementPublished, deleteAnnouncement } = usePortal()
const { data: announcements, error, refresh } = await useAsyncData('admin-announcements', () => getAnnouncements(100, false))
const form = reactive({ title: '', body: '', category: ANNOUNCEMENT_CATEGORIES[0] ?? 'General' })
const saving = ref(false)
const message = ref('')
const errorMessage = ref('')

async function run(action: () => Promise<void>, success: string) {
  message.value = ''
  errorMessage.value = ''
  try {
    await action()
    message.value = success
    await refresh()
  } catch (e: any) {
    errorMessage.value = e?.message ?? 'Something went wrong.'
  }
}

async function submit() {
  saving.value = true
  await run(async () => {
    await addAnnouncement({ title: form.title.trim(), body: form.body.trim(), category: form.category })
    form.title = ''
    form.body = ''
  }, 'Announcement posted.')
  saving.value = false
}

function togglePublished(id: number, current: boolean) {
  return run(() => setAnnouncementPublished(id, !current), current ? 'Announcement hidden.' : 'Announcement published.')
}

function remove(id: number) {
  if (!confirm('Delete this announcement permanently?')) return
  return run(() => deleteAnnouncement(id), 'Announcement deleted.')
}
</script>

<template>
  <div>
    <NuxtLink to="/admin" class="small">&larr; Admin dashboard</NuxtLink>
    <div class="page-head"><div><h1>Announcements</h1><p class="muted">Post news and advisories.</p></div></div>
    <p v-if="message" class="alert alert-success">{{ message }}</p>
    <p v-if="errorMessage" class="alert alert-error">{{ errorMessage }}</p>
    <div class="grid-2">
      <section class="card">
        <h2>New announcement</h2>
        <form class="form" @submit.prevent="submit">
          <label>Title<input v-model="form.title" required maxlength="150" /></label>
          <label>Category<select v-model="form.category"><option v-for="c in ANNOUNCEMENT_CATEGORIES" :key="c" :value="c">{{ c }}</option></select></label>
          <label>Message<textarea v-model="form.body" required rows="6" /></label>
          <button class="btn" type="submit" :disabled="saving">{{ saving ? 'Posting...' : 'Post announcement' }}</button>
        </form>
      </section>
      <section class="card">
        <h2>All announcements</h2>
        <p v-if="error" class="alert alert-error">Could not load announcements.</p>
        <p v-if="announcements && !announcements.length" class="muted">None yet.</p>
        <div v-for="a in announcements" :key="a.id" class="item">
          <div class="item-head"><strong>{{ a.title }}</strong><span class="tag" :class="a.is_published ? 'tag-event' : 'tag-hidden'">{{ a.is_published ? 'Published' : 'Hidden' }}</span></div>
          <div class="muted small">{{ a.category }} &middot; {{ formatDate(a.created_at) }}</div>
          <div class="row-actions"><button class="btn btn-small btn-outline" @click="togglePublished(a.id, a.is_published)">{{ a.is_published ? 'Hide' : 'Publish' }}</button><button class="btn btn-small btn-danger" @click="remove(a.id)">Delete</button></div>
        </div>
      </section>
    </div>
  </div>
</template>
