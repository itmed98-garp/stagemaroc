import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://lesctkynaqmaciclpkve.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxlc2N0a3luYXFtYWNpY2xwa3ZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyMjQ5ODUsImV4cCI6MjA5NTgwMDk4NX0.6FE6NNPpdFnr0mjA1YTh_EdBJBxklpDF2AEAaYEXflU'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
