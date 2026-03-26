'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { ChevronRight, ChevronLeft, Check } from 'lucide-react'

const steps = [
  { id: 1, title: 'Platform', description: 'Choose your ad platform' },
  { id: 2, title: 'Basics', description: 'Campaign name and budget' },
  { id: 3, title: 'Targeting', description: 'Audience and location' },
  { id: 4, title: 'Review', description: 'Confirm and launch' },
]

const platformOptions = [
  { value: 'linkedin', label: 'LinkedIn Ads', description: 'B2B targeting, professional audience' },
  { value: 'google', label: 'Google Ads', description: 'Search, display, and YouTube ads' },
]

const objectiveOptions = [
  { value: 'awareness', label: 'Brand Awareness' },
  { value: 'consideration', label: 'Website Traffic' },
  { value: 'conversion', label: 'Lead Generation' },
]

export default function CreateCampaignPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = React.useState(1)
  const [creating, setCreating] = React.useState(false)
  const [formData, setFormData] = React.useState({
    platform: '',
    name: '',
    objective: '',
    budget: '',
    dailyBudget: '',
    audience: '',
    location: '',
    keywords: '',
  })

  const handleNext = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1)
  }

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  const handleLaunch = async () => {
    setCreating(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    router.push('/campaigns')
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1: return !!formData.platform
      case 2: return !!formData.name && !!formData.budget
      case 3: return !!formData.location
      default: return true
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-foreground-muted mb-2">
          <Link href="/campaigns" className="hover:text-foreground transition-colors">
            Campaigns
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span>Create Campaign</span>
        </div>
        <h1 className="text-2xl font-bold text-foreground">Create Campaign</h1>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center gap-3">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                  currentStep > step.id
                    ? 'bg-emerald-500 text-white'
                    : currentStep === step.id
                    ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500'
                    : 'bg-background-secondary text-foreground-muted'
                }`}
              >
                {currentStep > step.id ? <Check className="w-5 h-5" /> : step.id}
              </div>
              <span className={`text-xs mt-1 ${currentStep >= step.id ? 'text-foreground' : 'text-foreground-muted'}`}>
                {step.title}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className={`w-16 h-0.5 mb-6 ${currentStep > step.id ? 'bg-emerald-500' : 'bg-background-secondary'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle>{steps[currentStep - 1].title}</CardTitle>
          <CardDescription>{steps[currentStep - 1].description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1: Platform */}
          {currentStep === 1 && (
            <div className="grid grid-cols-2 gap-4">
              {platformOptions.map((platform) => (
                <button
                  key={platform.value}
                  onClick={() => setFormData({ ...formData, platform: platform.value })}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    formData.platform === platform.value
                      ? 'border-emerald-500 bg-emerald-500/5'
                      : 'border-border hover:border-emerald-500/50'
                  }`}
                >
                  <h4 className="font-medium text-foreground">{platform.label}</h4>
                  <p className="text-sm text-foreground-muted mt-1">{platform.description}</p>
                </button>
              ))}
            </div>
          )}

          {/* Step 2: Basics */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <Input
                label="Campaign Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Q2 LinkedIn Lead Gen"
              />
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Marketing Objective</label>
                <Select
                  value={formData.objective}
                  onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
                  options={objectiveOptions}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Total Budget ($)"
                  type="number"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  placeholder="5000"
                />
                <Input
                  label="Daily Budget ($)"
                  type="number"
                  value={formData.dailyBudget}
                  onChange={(e) => setFormData({ ...formData, dailyBudget: e.target.value })}
                  placeholder="166"
                />
              </div>
            </div>
          )}

          {/* Step 3: Targeting */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <Input
                label="Target Audience"
                value={formData.audience}
                onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                placeholder="e.g., Marketing Managers, VP Marketing, SaaS companies"
              />
              <Input
                label="Target Locations"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., United States, United Kingdom, Canada"
              />
              <Input
                label="Keywords (optional)"
                value={formData.keywords}
                onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                placeholder="e.g., SaaS, B2B, marketing automation"
              />
            </div>
          )}

          {/* Step 4: Review */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-background-secondary space-y-2">
                <div className="flex justify-between">
                  <span className="text-foreground-muted">Platform</span>
                  <span className="text-foreground font-medium">
                    {formData.platform === 'linkedin' ? 'LinkedIn Ads' : 'Google Ads'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground-muted">Campaign Name</span>
                  <span className="text-foreground font-medium">{formData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground-muted">Objective</span>
                  <span className="text-foreground font-medium">{formData.objective || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground-muted">Total Budget</span>
                  <span className="text-foreground font-medium">${formData.budget || '0'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground-muted">Daily Budget</span>
                  <span className="text-foreground font-medium">${formData.dailyBudget || '0'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground-muted">Audience</span>
                  <span className="text-foreground font-medium">{formData.audience || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground-muted">Location</span>
                  <span className="text-foreground font-medium">{formData.location || 'Not set'}</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          onClick={handleBack}
          disabled={currentStep === 1}
          className="gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </Button>
        {currentStep < 4 ? (
          <Button variant="primary" onClick={handleNext} disabled={!canProceed()} className="gap-2">
            Next
            <ChevronRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button variant="primary" onClick={handleLaunch} loading={creating} className="gap-2">
            <Check className="w-4 h-4" />
            Launch Campaign
          </Button>
        )}
      </div>
    </div>
  )
}
