export default defineNuxtRouteMiddleware(async () => {
  const { loadProfile } = useProfile()
  const profile = await loadProfile()
  if (profile?.role !== 'admin') return navigateTo('/')
})
