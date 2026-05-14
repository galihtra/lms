import { create } from 'zustand'
import { supabase, Profile } from '@/lib/supabase'
import type { Session } from '@supabase/supabase-js'

interface AuthState {
  session: Session | null
  profile: Profile | null
  loading: boolean
  initialized: boolean
  initialize: () => Promise<void>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const fetchProfile = async (userId: string): Promise<Profile | null> => {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  return data
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  profile: null,
  loading: true,
  initialized: false,

  initialize: async () => {
    if (get().initialized) return

    try {
      // Get the current session
      const { data: { session } } = await supabase.auth.getSession()
      
      if (session?.user) {
        const profile = await fetchProfile(session.user.id)
        set({ session, profile, loading: false, initialized: true })
      } else {
        set({ session: null, profile: null, loading: false, initialized: true })
      }

      // Listen for auth changes (login, logout, token refresh)
      supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          if (session?.user) {
            const profile = await fetchProfile(session.user.id)
            set({ session, profile, loading: false, initialized: true })
          }
        } else if (event === 'SIGNED_OUT') {
          set({ session: null, profile: null, loading: false })
        }
      })
    } catch {
      set({ loading: false, initialized: true })
    }
  },

  signOut: async () => {
    await supabase.auth.signOut()
    set({ session: null, profile: null })
  },

  refreshProfile: async () => {
    const session = get().session
    if (!session?.user) return

    const profile = await fetchProfile(session.user.id)
    if (profile) {
      set({ profile })
    }
  }
}))

