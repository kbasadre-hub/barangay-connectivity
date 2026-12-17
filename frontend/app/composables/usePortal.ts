export interface Announcement {
  id: number
  title: string
  body: string
  category: string
  is_published: boolean
  created_at: string
}

export interface ResidentInfo {
  full_name: string
  purok: string | null
  contact_number: string | null
  email: string | null
}

export interface DocumentRequest {
  id: number
  resident_id: string
  document_type: string
  purpose: string
  status: string
  remarks: string | null
  created_at: string
  updated_at: string
  profiles?: ResidentInfo | null
}

export interface Concern {
  id: number
  resident_id: string
  category: string
  subject: string
  details: string
  location: string | null
  status: string
  admin_reply: string | null
  created_at: string
  updated_at: string
  profiles?: ResidentInfo | null
}

export interface ProfileUpdate {
  full_name: string
  purok: string | null
  address: string | null
  contact_number: string | null
}

const RESIDENT_FIELDS = 'profiles(full_name, purok, contact_number, email)'

export function usePortal() {
  const supabase = useSupabaseClient<any>()

  async function getAnnouncements(limit = 50, publishedOnly = true) {
    let query = supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)
    if (publishedOnly) query = query.eq('is_published', true)
    const { data, error } = await query
    if (error) throw error
    return data as Announcement[]
  }

  async function getAnnouncement(id: number) {
    const { data, error } = await supabase.from('announcements').select('*').eq('id', id).single()
    if (error) throw error
    return data as Announcement
  }

  async function addAnnouncement(item: { title: string; body: string; category: string }) {
    const { error } = await supabase.from('announcements').insert(item)
    if (error) throw error
  }

  async function setAnnouncementPublished(id: number, isPublished: boolean) {
    const { error } = await supabase.from('announcements').update({ is_published: isPublished }).eq('id', id)
    if (error) throw error
  }

  async function deleteAnnouncement(id: number) {
    const { error } = await supabase.from('announcements').delete().eq('id', id)
    if (error) throw error
  }

  async function getRequests(residentId?: string) {
    let query = supabase
      .from('document_requests')
      .select(residentId ? '*' : `*, ${RESIDENT_FIELDS}`)
      .order('created_at', { ascending: false })
    if (residentId) query = query.eq('resident_id', residentId)
    const { data, error } = await query
    if (error) throw error
    return data as unknown as DocumentRequest[]
  }

  async function addRequest(item: { document_type: string; purpose: string }) {
    const { error } = await supabase.from('document_requests').insert(item)
    if (error) throw error
  }

  async function cancelRequest(id: number) {
    const { error } = await supabase.from('document_requests').delete().eq('id', id)
    if (error) throw error
  }

  async function updateRequest(id: number, changes: { status: string; remarks: string | null }) {
    const { error } = await supabase.from('document_requests').update(changes).eq('id', id)
    if (error) throw error
  }

  async function getConcerns(residentId?: string) {
    let query = supabase
      .from('concerns')
      .select(residentId ? '*' : `*, ${RESIDENT_FIELDS}`)
      .order('created_at', { ascending: false })
    if (residentId) query = query.eq('resident_id', residentId)
    const { data, error } = await query
    if (error) throw error
    return data as unknown as Concern[]
  }

  async function addConcern(item: { category: string; subject: string; details: string; location: string | null }) {
    const { error } = await supabase.from('concerns').insert(item)
    if (error) throw error
  }

  async function updateConcern(id: number, changes: { status: string; admin_reply: string | null }) {
    const { error } = await supabase.from('concerns').update(changes).eq('id', id)
    if (error) throw error
  }

  async function updateProfile(id: string, changes: ProfileUpdate) {
    const { error } = await supabase.from('profiles').update(changes).eq('id', id)
    if (error) throw error
  }

  async function countRows(table: string, column?: string, value?: string) {
    let query = supabase.from(table).select('*', { count: 'exact', head: true })
    if (column && value !== undefined) query = query.eq(column, value)
    const { count, error } = await query
    if (error) throw error
    return count ?? 0
  }

  async function getAdminStats() {
    const [pendingRequests, readyRequests, openConcerns, residents, announcements] = await Promise.all([
      countRows('document_requests', 'status', 'Pending'),
      countRows('document_requests', 'status', 'Ready for Pickup'),
      countRows('concerns', 'status', 'Open'),
      countRows('profiles', 'role', 'resident'),
      countRows('announcements')
    ])
    return { pendingRequests, readyRequests, openConcerns, residents, announcements }
  }

  return {
    getAnnouncements,
    getAnnouncement,
    addAnnouncement,
    setAnnouncementPublished,
    deleteAnnouncement,
    getRequests,
    addRequest,
    cancelRequest,
    updateRequest,
    getConcerns,
    addConcern,
    updateConcern,
    updateProfile,
    getAdminStats
  }
}
