export interface Profile {
  id: string
  email: string | null
  full_name: string
  purok: string | null
  address: string | null
  contact_number: string | null
  role: 'resident' | 'admin'
  created_at: string
}

export function useProfile() {
  const supabase = useSupabaseClient<any>()
  const user = useSupabaseUser()
  const profile = useState<Profile | null>('profile', () => null)

  async function loadProfile(force = false) {
    const userId = user.value?.sub
    if (!userId) {
      profile.value = null
      return null
    }
    if (profile.value?.id === userId && !force) return profile.value

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    profile.value = error ? null : data as Profile
    return profile.value
  }

  function clearProfile() {
    profile.value = null
  }

  const isAdmin = computed(() => profile.value?.role === 'admin')
  return { profile, isAdmin, loadProfile, clearProfile }
}
