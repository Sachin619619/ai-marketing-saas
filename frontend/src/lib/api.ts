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
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

// ==================== Auth ====================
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

// ==================== Onboarding ====================
export const onboardingApi = {
  start: () => apiClient.post('/onboarding/start'),
  updateStep: (step: string, data: Record<string, any>) =>
    apiClient.put(`/onboarding/step/${step}`, data),
  getStatus: () => apiClient.get<any>('/onboarding/status'),
  complete: (data: Record<string, any>) => apiClient.post('/onboarding/complete', data),
  getIcp: () => apiClient.get<any>('/onboarding/icp'),
}

// ==================== Strategy ====================
export const strategyApi = {
  getStrategies: () => apiClient.get<any[]>('/strategies'),
  getStrategy: (id: string) => apiClient.get<any>(`/strategies/${id}`),
  createStrategy: (data: any) => apiClient.post('/strategies', data),
  updateStrategy: (id: string, data: any) => apiClient.patch(`/strategies/${id}`, data),
  approveStrategy: (id: string) => apiClient.post(`/strategies/${id}/approve`),
  regenerateStrategy: (id: string) => apiClient.post(`/strategies/${id}/regenerate`),
  regenerateIcp: () => apiClient.post('/strategies/icp'),
  getFunnel: (id: string) => apiClient.get<any>(`/strategies/${id}/funnel`),
  getChannels: (id: string) => apiClient.get<any>(`/strategies/${id}/channels`),
}

// ==================== Content ====================
export const contentApi = {
  getContents: (params?: { type?: string; status?: string }) =>
    apiClient.get<any[]>('/content', { params }),
  createContent: (data: any) => apiClient.post('/content', data),
  getContent: (id: string) => apiClient.get<any>(`/content/${id}`),
  updateContent: (id: string, data: any) => apiClient.patch(`/content/${id}`, data),
  deleteContent: (id: string) => apiClient.delete(`/content/${id}`),
  generateContent: (data: { type: string; strategy_id?: string; keywords?: string[]; tone?: string }) =>
    apiClient.post<any>('/content/generate', data),
  publishContent: (id: string) => apiClient.post(`/content/${id}/publish`),
  scheduleContent: (id: string, scheduledAt: string) =>
    apiClient.post(`/content/${id}/schedule`, { scheduled_at: scheduledAt }),
  getContentVersions: (id: string) => apiClient.get<any[]>(`/content/${id}/versions`),
  generateBlog: (data: { topic: string; keywords?: string[]; tone?: string }) =>
    apiClient.post<any>('/content/blog', data),
  generateLinkedin: (data: { topic: string; keywords?: string[]; tone?: string }) =>
    apiClient.post<any>('/content/linkedin', data),
  generateAds: (data: { topic: string; keywords?: string[]; tone?: string }) =>
    apiClient.post<any>('/content/ads', data),
}

// ==================== Campaigns ====================
export const campaignsApi = {
  getCampaigns: () => apiClient.get<any[]>('/campaigns'),
  createCampaign: (data: any) => apiClient.post('/campaigns', data),
  getCampaign: (id: string) => apiClient.get<any>(`/campaigns/${id}`),
  updateCampaign: (id: string, data: any) => apiClient.patch(`/campaigns/${id}`, data),
  deleteCampaign: (id: string) => apiClient.delete(`/campaigns/${id}`),
  startCampaign: (id: string) => apiClient.post(`/campaigns/${id}/start`),
  pauseCampaign: (id: string) => apiClient.post(`/campaigns/${id}/pause`),
  resumeCampaign: (id: string) => apiClient.post(`/campaigns/${id}/resume`),
  getCampaignStats: (id: string) => apiClient.get<any>(`/campaigns/${id}/stats`),
  getCampaignAds: (id: string) => apiClient.get<any[]>(`/campaigns/${id}/ads`),
  createAd: (campaignId: string, data: any) =>
    apiClient.post(`/campaigns/${campaignId}/ads`, data),
}

// ==================== Leads ====================
export const leadsApi = {
  getLeads: (params?: { page?: number; limit?: number; status?: string; grade?: string }) =>
    apiClient.get<any>('/leads', { params }),
  createLead: (data: any) => apiClient.post('/leads', data),
  getLead: (id: string) => apiClient.get<any>(`/leads/${id}`),
  updateLead: (id: string, data: any) => apiClient.patch(`/leads/${id}`, data),
  deleteLead: (id: string) => apiClient.delete(`/leads/${id}`),
  getLeadActivities: (id: string) => apiClient.get<any[]>(`/leads/${id}/activities`),
  addLeadActivity: (id: string, data: { type: string; description: string }) =>
    apiClient.post(`/leads/${id}/activities`, data),
  getLeadScore: (id: string) => apiClient.get<any>(`/leads/${id}/score`),
  rescoreLead: (id: string) => apiClient.post(`/leads/${id}/rescore`),
  getSegments: () => apiClient.get<any[]>('/leads/segments'),
}

// ==================== Email Campaigns ====================
export const emailCampaignsApi = {
  getCampaigns: () => apiClient.get<any[]>('/email/campaigns'),
  createCampaign: (data: any) => apiClient.post('/email/campaigns', data),
  getCampaign: (id: string) => apiClient.get<any>(`/email/campaigns/${id}`),
  updateCampaign: (id: string, data: any) => apiClient.patch(`/email/campaigns/${id}`, data),
  sendCampaign: (id: string) => apiClient.post(`/email/campaigns/${id}/send`),
  getCampaignStats: (id: string) => apiClient.get<any>(`/email/campaigns/${id}/stats`),
}

// ==================== Email Sequences ====================
export const emailSequencesApi = {
  getSequences: () => apiClient.get<any[]>('/email/sequences'),
  createSequence: (data: any) => apiClient.post('/email/sequences', data),
  getSequence: (id: string) => apiClient.get<any>(`/email/sequences/${id}`),
  updateSequence: (id: string, data: any) => apiClient.patch(`/email/sequences/${id}`, data),
  enrollInSequence: (id: string, leadIds: string[]) =>
    apiClient.post(`/email/sequences/${id}/enroll`, { lead_ids: leadIds }),
}

// ==================== Analytics ====================
export const analyticsApi = {
  getOverview: () => apiClient.get<any>('/analytics/overview'),
  getLeadsAnalytics: () => apiClient.get<any>('/analytics/leads'),
  getCampaignAnalytics: () => apiClient.get<any>('/analytics/campaigns'),
  getRevenueAnalytics: () => apiClient.get<any>('/analytics/revenue'),
  getConversions: () => apiClient.get<any>('/analytics/conversions'),
  getCAC: () => apiClient.get<any>('/analytics/cac'),
  getROI: () => apiClient.get<any>('/analytics/roi'),
  getTrends: (params?: { start_date?: string; end_date?: string }) =>
    apiClient.get<any>('/analytics/trends', { params }),
  getChannels: () => apiClient.get<any>('/analytics/channels'),
  getRealtime: () => apiClient.get<any>('/analytics/realtime'),
}

// ==================== Billing ====================
export const billingApi = {
  getPlans: () => apiClient.get<any[]>('/billing/plans'),
  getSubscription: () => apiClient.get<any>('/billing/subscription'),
  subscribe: (planId: string, billingPeriod: 'monthly' | 'annual') =>
    apiClient.post('/billing/subscribe', { plan_id: planId, billing_period: billingPeriod }),
  upgradePlan: (planId: string) => apiClient.post('/billing/upgrade', { plan_id: planId }),
  downgradePlan: (planId: string) => apiClient.post('/billing/downgrade', { plan_id: planId }),
  cancelSubscription: () => apiClient.post('/billing/cancel'),
  getInvoices: () => apiClient.get<any[]>('/billing/invoices'),
  getInvoice: (id: string) => apiClient.get<any>(`/billing/invoices/${id}`),
  getBillingPortal: () => apiClient.post<{ url: string }>('/billing/portal'),
  createCheckout: (planId: string) =>
    apiClient.post<{ url: string }>('/billing/checkout', { plan_id: planId }),
}

// ==================== Notifications ====================
export const notificationsApi = {
  getNotifications: () => apiClient.get<any[]>('/notifications'),
  markAsRead: (id: string) => apiClient.patch(`/notifications/${id}/read`),
  markAllAsRead: () => apiClient.patch('/notifications/read-all'),
  deleteNotification: (id: string) => apiClient.delete(`/notifications/${id}`),
  getNotificationSettings: () => apiClient.get<any>('/notifications/settings'),
  updateNotificationSettings: (data: any) =>
    apiClient.patch('/notifications/settings', data),
}

// ==================== Admin ====================
export const adminApi = {
  getTenants: () => apiClient.get<any[]>('/admin/tenants'),
  getTenant: (id: string) => apiClient.get<any>(`/admin/tenants/${id}`),
  updateTenant: (id: string, data: any) => apiClient.patch(`/admin/tenants/${id}`, data),
  suspendTenant: (id: string) => apiClient.post(`/admin/tenants/${id}/suspend`),
  getUsers: () => apiClient.get<any[]>('/admin/users'),
  getSystemStats: () => apiClient.get<any>('/admin/system/stats'),
  getSystemHealth: () => apiClient.get<any>('/admin/system/health'),
  getAuditLogs: (params?: { page?: number; limit?: number }) =>
    apiClient.get<any>('/admin/audit-logs', { params }),
  getRevenue: () => apiClient.get<any>('/admin/revenue'),
}

// ==================== Ads ====================
export const adsApi = {
  getAccounts: () => apiClient.get<any[]>('/ads/accounts'),
  connectAccount: (data: { platform: string; access_token: string }) =>
    apiClient.post('/ads/accounts', data),
  disconnectAccount: (id: string) => apiClient.delete(`/ads/accounts/${id}`),
  syncAccount: (id: string) => apiClient.get(`/ads/accounts/${id}/sync`),
  getCampaigns: () => apiClient.get<any[]>('/ads/campaigns'),
  getABTests: () => apiClient.get<any[]>('/ads/ab-tests'),
}

export default apiClient
