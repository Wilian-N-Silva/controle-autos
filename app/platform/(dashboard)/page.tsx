import { createClient } from "@/lib/supabase/server"

export default async function DashboardHome() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  
  return <div>Dashboard Home</div>
}
