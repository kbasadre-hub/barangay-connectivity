<script setup lang="ts">
const supabase = useSupabaseClient()
const user = useSupabaseUser()
const mode = ref<'login' | 'signup'>('login')
const form = reactive({ fullName: '', purok: '', email: '', password: '' })
const loading = ref(false)
const message = ref('')
const errorMessage = ref('')

watch(user, (value) => {
  if (value) navigateTo('/')
}, { immediate: true })

async function submit() {
  loading.value = true
  message.value = ''
  errorMessage.value = ''
  try {
    if (mode.value === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          emailRedirectTo: `${window.location.origin}/confirm`,
          data: { full_name: form.fullName, purok: form.purok }
        }
      })
      if (error) throw error
      if (!data.session) message.value = 'Account created! Check your email and click the link to confirm.'
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password
      })
      if (error) throw error
    }
  } catch (e: any) {
    errorMessage.value = e?.message ?? 'Something went wrong.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="narrow">
    <h1>{{ mode === 'login' ? 'Log in' : 'Create a resident account' }}</h1>
    <p class="muted">{{ mode === 'login' ? 'Log in to request documents and report concerns.' : 'Register once, then request documents anytime.' }}</p>
    <form class="card form" @submit.prevent="submit">
      <template v-if="mode === 'signup'">
        <label>Full name<input v-model="form.fullName" required autocomplete="name" /></label>
        <label>Purok / Zone<input v-model="form.purok" required placeholder="e.g. Purok 3" /></label>
      </template>
      <label>Email<input v-model="form.email" type="email" required autocomplete="email" /></label>
      <label>Password<input v-model="form.password" type="password" required minlength="8" /></label>
      <button class="btn" type="submit" :disabled="loading">{{ loading ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Sign up' }}</button>
      <p v-if="message" class="alert alert-success">{{ message }}</p>
      <p v-if="errorMessage" class="alert alert-error">{{ errorMessage }}</p>
    </form>
    <p class="center">
      <a v-if="mode === 'login'" href="#" @click.prevent="mode = 'signup'">No account yet? Sign up</a>
      <a v-else href="#" @click.prevent="mode = 'login'">Already have an account? Log in</a>
    </p>
  </div>
</template>
