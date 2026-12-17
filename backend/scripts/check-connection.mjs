import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL
const secretKey = process.env.SUPABASE_SECRET_KEY

if (!url || !secretKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY in backend/.env')
  process.exit(1)
}

const supabase = createClient(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false }
})

for (const table of ['profiles', 'announcements', 'document_requests', 'concerns']) {
  const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true })
  if (error) {
    console.error(`Problem with table "${table}":`, error.message)
    process.exit(1)
  }
  console.log(`OK ${table.padEnd(18)} ${count} row(s)`)
}

console.log('Connected to Supabase!')
