// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: true },
  modules: ['@nuxtjs/supabase'],
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: 'Barangay Connectivity',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Resident-to-Barangay Portal' }
      ]
    }
  },
  supabase: {
    types: false,
    redirectOptions: {
      login: '/login',
      callback: '/confirm',
      include: ['/profile', '/requests', '/concerns', '/admin(/*)?'],
      exclude: []
    }
  }
})
