import { createClient } from '@supabase/supabase-js'

const env = process.env
const required = [
  'SUPABASE_URL',
  'SUPABASE_SECRET_KEY',
  'SEED_ADMIN_EMAIL',
  'SEED_ADMIN_PASSWORD',
  'SEED_RESIDENT_EMAIL',
  'SEED_RESIDENT_PASSWORD'
]
const missing = required.filter((name) => !env[name])
if (missing.length) {
  console.error('Missing in backend/.env:', missing.join(', '))
  process.exit(1)
}

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
})

async function ensureUser(email, password, fullName, purok) {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, purok }
  })
  if (!error) return data.user.id

  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', email.toLowerCase())
    .maybeSingle()
  if (profile) return profile.id
  throw error
}

async function countRows(table, column, value) {
  let query = supabase.from(table).select('*', { count: 'exact', head: true })
  if (column) query = query.eq(column, value)
  const { count, error } = await query
  if (error) throw error
  return count ?? 0
}

async function main() {
  const adminId = await ensureUser(
    env.SEED_ADMIN_EMAIL,
    env.SEED_ADMIN_PASSWORD,
    'Barangay Secretary',
    'Barangay Hall'
  )
  const { error: roleError } = await supabase
    .from('profiles')
    .update({ role: 'admin' })
    .eq('id', adminId)
  if (roleError) throw roleError
  console.log('Admin account ready:', env.SEED_ADMIN_EMAIL)

  const residentId = await ensureUser(
    env.SEED_RESIDENT_EMAIL,
    env.SEED_RESIDENT_PASSWORD,
    'Juan Dela Cruz',
    'Purok 3'
  )
  console.log('Resident account ready:', env.SEED_RESIDENT_EMAIL)

  if ((await countRows('announcements')) === 0) {
    const { error } = await supabase.from('announcements').insert([
      {
        title: 'Barangay Clean-up Drive',
        body: 'Join us this Saturday, 6:00 AM, at the covered court. Bring gloves and sacks. Snacks will be provided.',
        category: 'Event',
        created_by: adminId
      },
      {
        title: 'Free Medical Check-up',
        body: 'The Barangay Health Center will hold free check-ups and blood pressure monitoring every Wednesday, 8:00 AM to 12:00 NN.',
        category: 'Health',
        created_by: adminId
      },
      {
        title: 'Typhoon Preparedness Reminder',
        body: 'Prepare a go-bag with water, food, flashlight, and important documents. Evacuation center: Barangay Elementary School.',
        category: 'Safety',
        created_by: adminId
      }
    ])
    if (error) throw error
    console.log('Added 3 announcements.')
  }

  if ((await countRows('document_requests', 'resident_id', residentId)) === 0) {
    const { error } = await supabase.from('document_requests').insert({
      resident_id: residentId,
      document_type: 'Barangay Clearance',
      purpose: 'Employment requirement'
    })
    if (error) throw error
    console.log('Added a sample document request.')
  }

  if ((await countRows('concerns', 'resident_id', residentId)) === 0) {
    const { error } = await supabase.from('concerns').insert({
      resident_id: residentId,
      category: 'Infrastructure',
      subject: 'Broken streetlight',
      details: 'The streetlight near the basketball court has been off for a week.',
      location: 'Purok 3, near the basketball court'
    })
    if (error) throw error
    console.log('Added a sample concern.')
  }

  console.log('Seeding done!')
}

main().catch((err) => {
  console.error('Seed failed:', err.message ?? err)
  process.exit(1)
})
