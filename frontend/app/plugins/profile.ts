export default defineNuxtPlugin(async () => {
  const { loadProfile } = useProfile()
  await loadProfile()
})
