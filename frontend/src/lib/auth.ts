import { authApi } from './api'

export interface User {
  id: string
  email: string
  first_name?: string
  last_name?: string
  avatar_url?: string
  tenant_id: string
  role: string
  permissions: string[]
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
}

const TOKEN_KEY = 'access_token'
const REFRESH_TOKEN_KEY = 'refresh_token'
const USER_KEY = 'user'

export const auth = {
  /**
   * Save tokens to localStorage
   */
  saveTokens: (tokens: AuthTokens) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, tokens.access_token)
      localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh_token)
    }
  },

  /**
   * Get access token from localStorage
   */
  getToken: (): string | null => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem(TOKEN_KEY)
  },

  /**
   * Get refresh token from localStorage
   */
  getRefreshToken: (): string | null => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem(REFRESH_TOKEN_KEY)
  },

  /**
   * Clear all auth data from localStorage
   */
  clearTokens: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(REFRESH_TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    }
  },

  /**
   * Save user data to localStorage
   */
  saveUser: (user: User) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    }
  },

  /**
   * Get user data from localStorage
   */
  getUser: (): User | null => {
    if (typeof window === 'undefined') return null
    const userStr = localStorage.getItem(USER_KEY)
    if (!userStr) return null
    try {
      return JSON.parse(userStr) as User
    } catch {
      return null
    }
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated: (): boolean => {
    return !!auth.getToken()
  },

  /**
   * Login user
   */
  login: async (email: string, password: string): Promise<{ user: User }> => {
    const response = await authApi.login({ email, password })
    const { access_token, refresh_token } = response.data
    auth.saveTokens({ access_token, refresh_token })
    // Fetch user profile
    const profileResponse = await authApi.getMe()
    const user = profileResponse.data
    auth.saveUser(user)
    return { user }
  },

  /**
   * Register new user
   */
  register: async (
    email: string,
    password: string,
    firstName?: string,
    lastName?: string
  ): Promise<{ user: User }> => {
    const response = await authApi.register({
      email,
      password,
      first_name: firstName,
      last_name: lastName,
    })
    const { access_token, refresh_token } = response.data
    auth.saveTokens({ access_token, refresh_token })
    // Fetch user profile
    const profileResponse = await authApi.getMe()
    const user = profileResponse.data
    auth.saveUser(user)
    return { user }
  },

  /**
   * Logout user
   */
  logout: async (): Promise<void> => {
    try {
      await authApi.logout()
    } catch {
      // Ignore errors on logout
    }
    auth.clearTokens()
  },

  /**
   * Refresh access token
   */
  refreshToken: async (): Promise<boolean> => {
    const refreshToken = auth.getRefreshToken()
    if (!refreshToken) return false
    try {
      const response = await authApi.refresh(refreshToken)
      localStorage.setItem(TOKEN_KEY, response.data.access_token)
      return true
    } catch {
      auth.clearTokens()
      return false
    }
  },
}
