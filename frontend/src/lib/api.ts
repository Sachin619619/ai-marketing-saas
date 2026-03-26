import axios, { type AxiosInstance, type AxiosError, type InternalAxiosRequestConfig } from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
})

// Request interceptor - add auth token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token')
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - handle errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        // Redirect to login if not already there
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

// API endpoints
export const authApi = {
  register: (data: { email: string; password: string; first_name?: string; last_name?: string }) =>
    apiClient.post<{ access_token: string; refresh_token: string; user: any }>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    apiClient.post<{ access_token: string; refresh_token: string; user: any }>('/auth/login', data),

  refresh: (refreshToken: string) =>
    apiClient.post<{ access_token: string }>('/auth/refresh', { refresh_token: refreshToken }),

  logout: () => apiClient.post('/auth/logout'),

  getMe: () => apiClient.get<any>('/auth/me'),
}

export const onboardingApi = {
  start: () => apiClient.post('/onboarding/start'),

  updateStep: (step: string, data: Record<string, any>) =>
    apiClient.put(`/onboarding/step/${step}`, data),

  getStatus: () => apiClient.get<any>('/onboarding/status'),

  complete: (data: Record<string, any>) => apiClient.post('/onboarding/complete', data),

  getIcp: () => apiClient.get<any>('/onboarding/icp'),
}

export const strategyApi = {
  getStrategies: () => apiClient.get<any[]>('/strategies'),

  getStrategy: (id: string) => apiClient.get<any>(`/strategies/${id}`),

  approveStrategy: (id: string) => apiClient.post(`/strategies/${id}/approve`),

  regenerateStrategy: (id: string) => apiClient.post(`/strategies/${id}/regenerate`),
}

export const contentApi = {
  getContents: (params?: { type?: string; status?: string }) =>
    apiClient.get<any[]>('/content', { params }),

  createContent: (data: any) => apiClient.post('/content', data),

  getContent: (id: string) => apiClient.get<any>(`/content/${id}`),

  updateContent: (id: string, data: any) => apiClient.patch(`/content/${id}`, data),

  deleteContent: (id: string) => apiClient.delete(`/content/${id}`),

  generateContent: (data: { type: string; strategy_id?: string; keywords?: string[]; tone?: string }) =>
    apiClient.post<any>('/content/generate', data),
}

export const campaignsApi = {
  getCampaigns: () => apiClient.get<any[]>('/campaigns'),

  createCampaign: (data: any) => apiClient.post('/campaigns', data),

  getCampaign: (id: string) => apiClient.get<any>(`/campaigns/${id}`),

  updateCampaign: (id: string, data: any) => apiClient.patch(`/campaigns/${id}`, data),

  deleteCampaign: (id: string) => apiClient.delete(`/campaigns/${id}`),

  startCampaign: (id: string) => apiClient.post(`/campaigns/${id}/start`),

  pauseCampaign: (id: string) => apiClient.post(`/campaigns/${id}/pause`),

  getCampaignStats: (id: string) => apiClient.get<any>(`/campaigns/${id}/stats`),
}

export const leadsApi = {
  getLeads: (params?: { page?: number; limit?: number; status?: string }) =>
    apiClient.get<any>('/leads', { params }),

  createLead: (data: any) => apiClient.post('/leads', data),

  getLead: (id: string) => apiClient.get<any>(`/leads/${id}`),

  updateLead: (id: string, data: any) => apiClient.patch(`/leads/${id}`, data),

  deleteLead: (id: string) => apiClient.delete(`/leads/${id}`),

  getLeadActivities: (id: string) => apiClient.get<any[]>(`/leads/${id}/activities`),
}

export const analyticsApi = {
  getOverview: () => apiClient.get<any>('/analytics/overview'),

  getLeadsAnalytics: () => apiClient.get<any>('/analytics/leads'),

  getCampaignAnalytics: () => apiClient.get<any>('/analytics/campaigns'),

  getRevenueAnalytics: () => apiClient.get<any>('/analytics/revenue'),

  getTrends: (params?: { start_date?: string; end_date?: string }) =>
    apiClient.get<any>('/analytics/trends', { params }),
}

export const billingApi = {
  getPlans: () => apiClient.get<any[]>('/billing/plans'),

  getSubscription: () => apiClient.get<any>('/billing/subscription'),

  subscribe: (planId: string, billingPeriod: 'monthly' | 'annual') =>
    apiClient.post('/billing/subscribe', { plan_id: planId, billing_period: billingPeriod }),

  cancelSubscription: () => apiClient.post('/billing/cancel'),

  getInvoices: () => apiClient.get<any[]>('/billing/invoices'),
}

export default apiClient
