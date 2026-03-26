// User types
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

// Onboarding types
export interface OnboardingData {
  // Step 1 - Business Info
  business_name?: string
  business_type?: string
  industry?: string
  website_url?: string
  business_description?: string

  // Step 2 - Target Audience
  audience_age_range?: string
  audience_gender?: string
  audience_location?: string
  audience_interests?: string
  pain_points?: string

  // Step 3 - Budget & Goals
  monthly_budget?: string
  primary_goal?: string
  secondary_goals?: string[]
  timeline?: string
}

// Business types
export const BUSINESS_TYPES = [
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'saas', label: 'SaaS' },
  { value: 'real_estate', label: 'Real Estate' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'education', label: 'Education' },
  { value: 'other', label: 'Other' },
] as const

// Age ranges
export const AGE_RANGES = [
  { value: '18-24', label: '18-24' },
  { value: '25-34', label: '25-34' },
  { value: '35-44', label: '35-44' },
  { value: '45-54', label: '45-54' },
  { value: '55-64', label: '55-64' },
  { value: '65+', label: '65+' },
] as const

// Gender options
export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'both', label: 'Both' },
  { value: 'other', label: 'Other' },
] as const

// Budget options
export const BUDGET_OPTIONS = [
  { value: 'under_500', label: 'Under $500' },
  { value: '500_1000', label: '$500 - $1,000' },
  { value: '1000_5000', label: '$1,000 - $5,000' },
  { value: '5000_plus', label: '$5,000+' },
] as const

// Goal options
export const GOAL_OPTIONS = [
  { value: 'leads', label: 'Lead Generation' },
  { value: 'revenue', label: 'Revenue Growth' },
  { value: 'traffic', label: 'Website Traffic' },
  { value: 'brand_awareness', label: 'Brand Awareness' },
] as const

// Secondary goal options
export const SECONDARY_GOALS = [
  { value: 'email_signups', label: 'Email Signups' },
  { value: 'social_followers', label: 'Social Media Followers' },
  { value: 'content_engagement', label: 'Content Engagement' },
  { value: 'app_installs', label: 'App Installs' },
  { value: 'event_registrations', label: 'Event Registrations' },
] as const

// Timeline options
export const TIMELINE_OPTIONS = [
  { value: '1_month', label: '1 Month' },
  { value: '3_months', label: '3 Months' },
  { value: '6_months', label: '6 Months' },
  { value: '12_months', label: '12 Months' },
] as const

// Campaign types
export interface Campaign {
  id: string
  name: string
  campaign_type: string
  status: 'draft' | 'active' | 'paused' | 'completed' | 'archived'
  budget_daily_cents?: number
  budget_total_cents?: number
  start_date?: string
  end_date?: string
  created_at: string
}

// Lead types
export interface Lead {
  id: string
  email: string
  first_name?: string
  last_name?: string
  company_name?: string
  job_title?: string
  lead_score: number
  lead_grade?: 'A' | 'B' | 'C' | 'D'
  lifecycle_stage?: string
  status: string
  source?: string
  created_at: string
}

// Content types
export interface Content {
  id: string
  title?: string
  content_type: 'blog_post' | 'linkedin_post' | 'ad_copy' | 'email_template' | 'social_post'
  status: 'draft' | 'scheduled' | 'published' | 'archived'
  created_at: string
}

// Strategy types
export interface Strategy {
  id: string
  name: string
  status: 'draft' | 'approved' | 'active' | 'archived'
  summary?: string
  created_at: string
}

// Analytics types
export interface AnalyticsOverview {
  total_leads: number
  conversion_rate: number
  cac: number
  roi: number
  leads_by_source: Record<string, number>
  revenue_by_month: Record<string, number>
}
