import { create } from 'zustand'
import { auth, type User } from '@/lib/auth'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  setUser: (user: User | null) => void
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, firstName?: string, lastName?: string) => Promise<void>
  logout: () => Promise<void>
  checkAuth: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: auth.getUser(),
  isAuthenticated: auth.isAuthenticated(),
  isLoading: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  login: async (email, password) => {
    set({ isLoading: true })
    try {
      const { user } = await auth.login(email, password)
      set({ user, isAuthenticated: true, isLoading: false })
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  register: async (email, password, firstName, lastName) => {
    set({ isLoading: true })
    try {
      const { user } = await auth.register(email, password, firstName, lastName)
      set({ user, isAuthenticated: true, isLoading: false })
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  logout: async () => {
    set({ isLoading: true })
    try {
      await auth.logout()
      set({ user: null, isAuthenticated: false, isLoading: false })
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  checkAuth: () => {
    const isAuth = auth.isAuthenticated()
    const user = auth.getUser()
    set({ isAuthenticated: isAuth, user })
  },
}))
