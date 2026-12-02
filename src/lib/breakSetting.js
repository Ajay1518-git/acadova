import { supabase } from './supabaseClient'

const getUserId = async () => {
  const { data } = await supabase.auth.getSession()
  return data.session?.user?.id || null
}

// Returns the saved break length, or null if none is saved in the cloud yet.
export const loadBreakMinutes = async () => {
  const userId = await getUserId()

  if (!userId) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('break_minutes')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error

  return data?.break_minutes ?? null
}

export const saveBreakMinutes = async minutes => {
  const userId = await getUserId()

  if (!userId) return

  const { error } = await supabase
    .from('profiles')
    .upsert({ id: userId, break_minutes: minutes }, { onConflict: 'id' })

  if (error) throw error
}
