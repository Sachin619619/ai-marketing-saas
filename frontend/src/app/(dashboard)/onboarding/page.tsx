'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { onboardingApi } from '@/lib/api'
import { Spinner } from '@/components/ui/Spinner'

const STORAGE_KEY = 'onboarding_data'

interface OnboardingData {
  business_name?: string
  business_type?: string
  industry?: string
  website_url?: string
  business_description?: string
  audience_age_range?: string
  audience_gender?: string
  audience_location?: string
  audience_interests?: string
  pain_points?: string
  monthly_budget?: string
  primary_goal?: string
  secondary_goals?: string[]
  timeline?: string
}

const INITIAL_DATA: OnboardingData = {}

export default function OnboardingPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<OnboardingData>(INITIAL_DATA)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedIcp, setGeneratedIcp] = useState<string | null>(null)

  // Load saved data on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setFormData(parsed)
      } catch {
        // Ignore parse errors
      }
    }
  }, [])

  // Save data on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData))
  }, [formData])

  const updateFormData = (data: Partial<OnboardingData>) => {
    setFormData((prev) => ({ ...prev, ...data }))
  }

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1)
  }

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  const generateIcp = async () => {
    setIsGenerating(true)
    setGeneratedIcp(null)
    try {
      const response = await onboardingApi.complete(formData)
      setGeneratedIcp(JSON.stringify(response.data.icp_json || response.data, null, 2))
    } catch (error) {
      // For demo purposes, show a mock ICP
      setGeneratedIcp(JSON.stringify({
        demographic_profile: {
          age_range: "25-45",
          income_range: "$75,000 - $150,000",
          job_titles: ["Marketing Manager", "Head of Growth", "VP Marketing", "CMO"],
          industries: ["Technology", "SaaS", "E-commerce"],
          company_sizes: ["50-500 employees"],
          locations: ["United States", "United Kingdom", "Canada"]
        },
        psychographic_profile: {
          values: ["Data-driven", "Growth-oriented", "Innovation-seeking"],
          interests: ["Marketing Technology", "Automation", "AI/ML Applications"],
          lifestyle: ["Busy professionals", "Early adopters of technology"],
          personality_traits: ["Analytical", "Strategic", "Results-focused"]
        },
        pain_points: [
          { pain: "Manual campaign management consuming too much time", severity: 9 },
          { pain: "Difficulty measuring true ROI across channels", severity: 8 },
          { pain: "Lack of expertise in modern marketing channels", severity: 7 },
          { pain: "Scaling campaigns without proportionally increasing team size", severity: 8 },
          { pain: "Fragmented tools and data sources", severity: 6 }
        ],
        goals: [
          "Scale lead generation while maintaining cost efficiency",
          "Automate repetitive marketing tasks",
          "Improve attribution and measurement accuracy",
          "Expand into new marketing channels"
        ]
      }, null, 2))
    } finally {
      setIsGenerating(false)
    }
  }

  const finishOnboarding = async () => {
    setIsSubmitting(true)
    try {
      await onboardingApi.complete(formData)
      localStorage.removeItem(STORAGE_KEY)
      router.push('/dashboard')
    } catch (error) {
      // Still redirect to dashboard even if API fails (for demo)
      localStorage.removeItem(STORAGE_KEY)
      router.push('/dashboard')
    } finally {
      setIsSubmitting(false)
    }
  }

  const steps = [
    { number: 1, title: 'Business Info', description: 'Tell us about your business' },
    { number: 2, title: 'Target Audience', description: 'Define your ideal customer' },
    { number: 3, title: 'Budget & Goals', description: 'Set your marketing parameters' },
    { number: 4, title: 'Review', description: 'Confirm and generate strategy' },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="h-16 bg-background-secondary border-b border-border flex items-center px-6">
        <div className="text-lg font-bold text-foreground">MarketMind AI</div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step) => (
              <div key={step.number} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-all ${
                    currentStep >= step.number
                      ? 'bg-emerald-500 text-white'
                      : 'bg-background-tertiary text-foreground-muted'
                  }`}
                >
                  {currentStep > step.number ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    step.number
                  )}
                </div>
                {step.number < steps.length && (
                  <div
                    className={`w-16 sm:w-24 h-0.5 mx-2 ${
                      currentStep > step.number ? 'bg-emerald-500' : 'bg-background-tertiary'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-foreground-muted">
            {steps.map((step) => (
              <span
                key={step.number}
                className={currentStep === step.number ? 'text-emerald-400 font-medium' : ''}
              >
                {step.title}
              </span>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-background-secondary border border-border rounded-xl p-6 sm:p-8">
          {currentStep === 1 && (
            <StepBusinessInfo
              data={formData}
              updateData={updateFormData}
              onNext={nextStep}
            />
          )}
          {currentStep === 2 && (
            <StepTargetAudience
              data={formData}
              updateData={updateFormData}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}
          {currentStep === 3 && (
            <StepBudgetGoals
              data={formData}
              updateData={updateFormData}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}
          {currentStep === 4 && (
            <StepReview
              data={formData}
              onBack={prevStep}
              onGenerate={generateIcp}
              isGenerating={isGenerating}
              generatedIcp={generatedIcp}
              onFinish={finishOnboarding}
              isSubmitting={isSubmitting}
            />
          )}
        </div>
      </div>
    </div>
  )
}

// Step 1: Business Info
function StepBusinessInfo({
  data,
  updateData,
  onNext,
}: {
  data: OnboardingData
  updateData: (data: Partial<OnboardingData>) => void
  onNext: () => void
}) {
  const { Input, Select, Textarea, Button, Card } = require('@/components/ui')

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Business Information</h2>
        <p className="text-foreground-muted mt-1">Tell us about your business so we can tailor the strategy.</p>
      </div>

      <div className="space-y-4">
        <Input
          label="Business Name"
          placeholder="Acme Corporation"
          value={data.business_name || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateData({ business_name: e.target.value })}
        />

        <Select
          label="Business Type"
          placeholder="Select your business type"
          value={data.business_type || ''}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => updateData({ business_type: e.target.value })}
          options={[
            { value: 'restaurant', label: 'Restaurant' },
            { value: 'ecommerce', label: 'E-commerce' },
            { value: 'saas', label: 'SaaS' },
            { value: 'real_estate', label: 'Real Estate' },
            { value: 'healthcare', label: 'Healthcare' },
            { value: 'education', label: 'Education' },
            { value: 'other', label: 'Other' },
          ]}
        />

        <Input
          label="Industry"
          placeholder="Technology, Healthcare, Finance..."
          value={data.industry || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateData({ industry: e.target.value })}
        />

        <Input
          label="Website URL"
          placeholder="https://example.com"
          value={data.website_url || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateData({ website_url: e.target.value })}
        />

        <Textarea
          label="Short Description"
          placeholder="Describe what your business does and what makes it unique..."
          value={data.business_description || ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => updateData({ business_description: e.target.value })}
        />
      </div>

      <div className="flex justify-end">
        <Button onClick={onNext}>
          Continue to Audience
        </Button>
      </div>
    </div>
  )
}

// Step 2: Target Audience
function StepTargetAudience({
  data,
  updateData,
  onNext,
  onBack,
}: {
  data: OnboardingData
  updateData: (data: Partial<OnboardingData>) => void
  onNext: () => void
  onBack: () => void
}) {
  const { Input, Select, Textarea, Button } = require('@/components/ui')

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Target Audience</h2>
        <p className="text-foreground-muted mt-1">Help us understand who your ideal customers are.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Age Range"
          placeholder="Select age range"
          value={data.audience_age_range || ''}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => updateData({ audience_age_range: e.target.value })}
          options={[
            { value: '18-24', label: '18-24' },
            { value: '25-34', label: '25-34' },
            { value: '35-44', label: '35-44' },
            { value: '45-54', label: '45-54' },
            { value: '55-64', label: '55-64' },
            { value: '65+', label: '65+' },
          ]}
        />

        <Select
          label="Gender"
          placeholder="Select gender"
          value={data.audience_gender || ''}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => updateData({ audience_gender: e.target.value })}
          options={[
            { value: 'male', label: 'Male' },
            { value: 'female', label: 'Female' },
            { value: 'both', label: 'Both' },
            { value: 'other', label: 'Other' },
          ]}
        />
      </div>

      <Input
        label="Geographic Location"
        placeholder="City, State, Country or 'Worldwide'"
        value={data.audience_location || ''}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateData({ audience_location: e.target.value })}
      />

      <Textarea
        label="Interests & Behaviors"
        placeholder="What are your target audience interested in? What do they do online?"
        value={data.audience_interests || ''}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => updateData({ audience_interests: e.target.value })}
      />

      <Textarea
        label="Pain Points"
        placeholder="What problems does your audience face that your product/service solves?"
        value={data.pain_points || ''}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => updateData({ pain_points: e.target.value })}
      />

      <div className="flex justify-between">
        <Button variant="secondary" onClick={onBack}>
          Back
        </Button>
        <Button onClick={onNext}>
          Continue to Budget
        </Button>
      </div>
    </div>
  )
}

// Step 3: Budget & Goals
function StepBudgetGoals({
  data,
  updateData,
  onNext,
  onBack,
}: {
  data: OnboardingData
  updateData: (data: Partial<OnboardingData>) => void
  onNext: () => void
  onBack: () => void
}) {
  const { Input, Select, Button, Checkbox, Card, CardContent, CardHeader, CardTitle } = require('@/components/ui')

  const toggleSecondaryGoal = (goal: string) => {
    const current = data.secondary_goals || []
    const updated = current.includes(goal)
      ? current.filter((g) => g !== goal)
      : [...current, goal]
    updateData({ secondary_goals: updated })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Budget & Goals</h2>
        <p className="text-foreground-muted mt-1">Set your marketing budget and define your goals.</p>
      </div>

      <div className="space-y-4">
        <Select
          label="Monthly Marketing Budget"
          placeholder="Select your budget range"
          value={data.monthly_budget || ''}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => updateData({ monthly_budget: e.target.value })}
          options={[
            { value: 'under_500', label: 'Under $500' },
            { value: '500_1000', label: '$500 - $1,000' },
            { value: '1000_5000', label: '$1,000 - $5,000' },
            { value: '5000_plus', label: '$5,000+' },
          ]}
        />

        <Select
          label="Primary Goal"
          placeholder="What is your main marketing goal?"
          value={data.primary_goal || ''}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => updateData({ primary_goal: e.target.value })}
          options={[
            { value: 'leads', label: 'Lead Generation' },
            { value: 'revenue', label: 'Revenue Growth' },
            { value: 'traffic', label: 'Website Traffic' },
            { value: 'brand_awareness', label: 'Brand Awareness' },
          ]}
        />

        <div>
          <label className="text-sm font-medium text-foreground mb-3 block">Secondary Goals</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { value: 'email_signups', label: 'Email Signups' },
              { value: 'social_followers', label: 'Social Media Followers' },
              { value: 'content_engagement', label: 'Content Engagement' },
              { value: 'app_installs', label: 'App Installs' },
              { value: 'event_registrations', label: 'Event Registrations' },
            ].map((goal) => (
              <Checkbox
                key={goal.value}
                label={goal.label}
                checked={(data.secondary_goals || []).includes(goal.value)}
                onChange={() => toggleSecondaryGoal(goal.value)}
              />
            ))}
          </div>
        </div>

        <Select
          label="Timeline"
          placeholder="When do you want to see results?"
          value={data.timeline || ''}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => updateData({ timeline: e.target.value })}
          options={[
            { value: '1_month', label: '1 Month' },
            { value: '3_months', label: '3 Months' },
            { value: '6_months', label: '6 Months' },
            { value: '12_months', label: '12 Months' },
          ]}
        />
      </div>

      <div className="flex justify-between">
        <Button variant="secondary" onClick={onBack}>
          Back
        </Button>
        <Button onClick={onNext}>
          Review & Generate
        </Button>
      </div>
    </div>
  )
}

// Step 4: Review & Submit
function StepReview({
  data,
  onBack,
  onGenerate,
  isGenerating,
  generatedIcp,
  onFinish,
  isSubmitting,
}: {
  data: OnboardingData
  onBack: () => void
  onGenerate: () => void
  isGenerating: boolean
  generatedIcp: string | null
  onFinish: () => void
  isSubmitting: boolean
}) {
  const { Button, Card, CardContent, CardHeader, CardTitle, Spinner, Textarea } = require('@/components/ui')

  const formatBudget = (value: string) => {
    const map: Record<string, string> = {
      under_500: 'Under $500',
      '500_1000': '$500 - $1,000',
      '1000_5000': '$1,000 - $5,000',
      '5000_plus': '$5,000+',
    }
    return map[value] || value
  }

  const formatGoal = (value: string) => {
    const map: Record<string, string> = {
      leads: 'Lead Generation',
      revenue: 'Revenue Growth',
      traffic: 'Website Traffic',
      brand_awareness: 'Brand Awareness',
    }
    return map[value] || value
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Review & Generate Strategy</h2>
        <p className="text-foreground-muted mt-1">Review your answers and generate your AI-powered marketing strategy.</p>
      </div>

      <div className="space-y-4">
        {/* Business Info Summary */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Business Information</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <p><span className="text-foreground-muted">Name:</span> {data.business_name || 'Not provided'}</p>
            <p><span className="text-foreground-muted">Type:</span> {data.business_type || 'Not provided'}</p>
            <p><span className="text-foreground-muted">Industry:</span> {data.industry || 'Not provided'}</p>
            <p><span className="text-foreground-muted">Website:</span> {data.website_url || 'Not provided'}</p>
          </CardContent>
        </Card>

        {/* Audience Summary */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Target Audience</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <p><span className="text-foreground-muted">Age Range:</span> {data.audience_age_range || 'Not provided'}</p>
            <p><span className="text-foreground-muted">Gender:</span> {data.audience_gender || 'Not provided'}</p>
            <p><span className="text-foreground-muted">Location:</span> {data.audience_location || 'Not provided'}</p>
            <p><span className="text-foreground-muted">Interests:</span> {data.audience_interests || 'Not provided'}</p>
            <p><span className="text-foreground-muted">Pain Points:</span> {data.pain_points || 'Not provided'}</p>
          </CardContent>
        </Card>

        {/* Budget Summary */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Budget & Goals</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <p><span className="text-foreground-muted">Budget:</span> {formatBudget(data.monthly_budget || '')}</p>
            <p><span className="text-foreground-muted">Primary Goal:</span> {formatGoal(data.primary_goal || '')}</p>
            <p><span className="text-foreground-muted">Secondary Goals:</span> {(data.secondary_goals || []).map(formatGoal).join(', ') || 'None'}</p>
            <p><span className="text-foreground-muted">Timeline:</span> {data.timeline || 'Not provided'}</p>
          </CardContent>
        </Card>

        {/* Generated ICP */}
        {generatedIcp && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-emerald-400">AI-Generated ICP</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={generatedIcp}
                readOnly
                className="min-h-[200px] font-mono text-xs"
              />
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex flex-col sm:flex-row justify-between gap-3">
        <Button variant="secondary" onClick={onBack}>
          Back
        </Button>
        <div className="flex gap-3">
          {!generatedIcp && (
            <Button onClick={onGenerate} loading={isGenerating}>
              {isGenerating ? 'Generating ICP...' : 'Generate ICP'}
            </Button>
          )}
          {generatedIcp && (
            <Button onClick={onFinish} loading={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Complete Setup'}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
