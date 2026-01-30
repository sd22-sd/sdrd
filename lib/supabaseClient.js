import { createClient } from '@supabase/supabase-js'

// Replace with your Supabase project details
const supabaseUrl = 'https://flufjthdofvdpfqpxfgc.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZsdWZqdGhkb2Z2ZHBmcXB4ZmdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM3MDEzNTcsImV4cCI6MjA2OTI3NzM1N30.QT-s9MmsowD8R0VH7w4rWCgwNyrFqLA5V7nFhW9pizM' // paste your anon public key from the dashboard

export const supabase = createClient(supabaseUrl, supabaseKey)
