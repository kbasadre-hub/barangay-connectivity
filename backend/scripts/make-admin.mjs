import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL
const secretKey = process.env.SUPABASE_SECRET_KEY
const email = process.argv[2]?.trim().toLowerCase()

if (!url || !secretKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY in backend/.env')
  process.exit(1)
}
if (!email) {
  console.error('Usage: pnpm make-admin someone@example.com')
  process.exit(1)
}

const supabase = createClient(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false }
})

const { data, error } = await supabase
  .from('profiles')
  .update({ role: 'admin' })
  .eq('email', email)
  .select('email, full_name, role')

if (error) {
  console.error('Failed:', error.message)
  process.exit(1)
}
if (!data?.length) {
  console.error(`No account found for ${email}. The person must sign up first.`)
  process.exit(1)
}

console.log(`${data[0].full_name || data[0].email} is now an admin.`)
