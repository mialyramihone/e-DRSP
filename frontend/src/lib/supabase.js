import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://yfcmilerflupeqlzcnwy.supabase.co"

const supabaseKey = "sb_publishable_-z2SPNzNk2tzB7YEWUV8tA_Y0LzAXGY"

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
)