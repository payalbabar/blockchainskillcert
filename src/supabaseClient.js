import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://tchudbwkyvzsnxzwbabv.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRjaHVkYndreXZ6c254endiYWJ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI4NTg1MjgsImV4cCI6MjA2ODQzNDUyOH0.FiYkAMO0NVzKXhkHrqN66fw-5X5owuTSwqSbJjA7-Pw";

export const supabase = createClient(supabaseUrl, supabaseKey);