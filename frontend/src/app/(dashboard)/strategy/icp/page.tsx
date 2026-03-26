'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Spinner } from '@/components/ui/Spinner'
import { strategyApi } from '@/lib/api'
import {
  Users,
  Target,
  TrendingUp,
  RefreshCw,
  Building2,
  Briefcase,
  MapPin,
  AlertCircle,
  ChevronRight,
} from 'lucide-react'

const mockICP = {
  demographic_profile: {
    age_range: '28-45',
    income_range: '$80,000 - $200,000',
    job_titles: ['VP Marketing', 'Marketing Director', 'Head of Growth', 'CMO', 'Marketing Manager'],
    industries: ['SaaS', 'FinTech', 'HealthTech', 'E-commerce'],
    company_sizes: ['50-500 employees', 'Series A-C funded'],
    locations: ['United States', 'United Kingdom', 'Canada', 'Australia'],
  },
  psychographic_profile: {
    values: ['Data-driven decision making', 'Growth mindset', 'Innovation focused'],
    interests: ['Marketing technology', 'Growth hacking', 'Content marketing', 'B2B marketing'],
    lifestyle: ['Fast-paced environment', 'Results-oriented', 'Budget-conscious'],
    personality_traits: ['Analytical', 'Strategic', 'Forward-thinking'],
  },
  behavioral_patterns: {
    preferred_channels: ['LinkedIn', 'Email', 'Webinars', 'Industry blogs'],
    content_types: ['Case studies', 'Whitepapers', 'Webinars', 'ROI calculators'],
    purchase_behaviors: ['Research-heavy', 'Committee decisions', 'Trial before buy'],
    decision_making_process: 'Multi-stakeholder, typically 2-4 weeks evaluation period',
  },
  pain_points: [
    {
      pain: 'High customer acquisition costs with unclear ROI',
      severity: 9,
      description: 'Marketing teams struggle to justify spend without proper attribution',
    },
    {
      pain: 'Content production bottleneck',
      severity: 8,
      description: 'Cannot scale content output to match demand across channels',
    },
    {
      pain: 'Fragmented marketing stack',
      severity: 7,
      description: 'Using 5+ disconnected tools that do not talk to each other',
    },
    {
      pain: 'Lead quality vs quantity tradeoff',
      severity: 8,
      description: 'Getting leads but not the right leads for sales',
    },
    {
      pain: 'Keeping up with channel changes',
      severity: 6,
      description: 'Algorithms, policies, and best practices constantly evolving',
    },
  ],
  goals: [
    { goal: 'Reduce CAC by 30%', priority: 'High' },
    { goal: 'Increase lead volume by 50%', priority: 'High' },
    { goal: 'Improve lead-to-close rate', priority: 'High' },
    { goal: 'Scale content production 10x', priority: 'Medium' },
    { goal: 'Automate repetitive marketing tasks', priority: 'Medium' },
  ],
  objections: [
    'Budget already allocated to other initiatives',
    'Concerned about implementation complexity',
    'Skeptical of AI-generated content quality',
    'Need to see proof of ROI first',
  ],
  buying_triggers: [
    'New funding round requiring rapid growth',
    'Competitor using similar solution',
    'Marketing leader change',
    'Board pressure on unit economics',
  ],
  media_consumption: {
    social_platforms: ['LinkedIn', 'Twitter/X', 'YouTube'],
    blogs: ['Marketing Week', 'HubSpot Blog', 'McKinsey Insights'],
    newsletters: ['Morning Brew', 'Marketing Brew', 'SaaStr'],
    podcasts: ['Marketing Against the Grain', 'The Revenue Formula'],
  },
}

export default function ICPPage() {
  const [regenerating, setRegenerating] = useState(false)
  const [icp] = useState(mockICP)

  const handleRegenerate = async () => {
    setRegenerating(true)
    try {
      await strategyApi.regenerateStrategy('1')
    } catch (error) {
      console.error('Failed to regenerate ICP:', error)
    } finally {
      setRegenerating(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-foreground-muted mb-2">
            <Link href="/strategy" className="hover:text-foreground transition-colors">
              Strategy
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span>Ideal Customer Profile</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Ideal Customer Profile</h1>
          <p className="text-foreground-muted mt-1">
            AI-generated target customer definition based on your business context
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleRegenerate}
          loading={regenerating}
          className="gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Regenerate ICP
        </Button>
      </div>

      {regenerating && (
        <Card className="border-emerald-500/50 bg-emerald-500/5">
          <CardContent className="p-8 text-center">
            <Spinner size="lg" className="mx-auto mb-4" />
            <p className="text-lg font-medium text-foreground">AI is analyzing your data...</p>
            <p className="text-sm text-foreground-muted mt-1">
              Generating a refined ideal customer profile
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Demographics */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-500" />
              <CardTitle>Demographics</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-foreground-muted uppercase tracking-wider">Age Range</p>
                <p className="text-sm font-medium text-foreground mt-1">{icp.demographic_profile.age_range}</p>
              </div>
              <div>
                <p className="text-xs text-foreground-muted uppercase tracking-wider">Income Range</p>
                <p className="text-sm font-medium text-foreground mt-1">{icp.demographic_profile.income_range}</p>
              </div>
              <div>
                <p className="text-xs text-foreground-muted uppercase tracking-wider">Company Size</p>
                <p className="text-sm font-medium text-foreground mt-1">{icp.demographic_profile.company_sizes.join(', ')}</p>
              </div>
              <div>
                <p className="text-xs text-foreground-muted uppercase tracking-wider">Locations</p>
                <p className="text-sm font-medium text-foreground mt-1">{icp.demographic_profile.locations.join(', ')}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Job Titles</p>
              <div className="flex flex-wrap gap-2">
                {icp.demographic_profile.job_titles.map((title, i) => (
                  <Badge key={i} variant="secondary">{title}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Industries</p>
              <div className="flex flex-wrap gap-2">
                {icp.demographic_profile.industries.map((industry, i) => (
                  <Badge key={i} variant="secondary">{industry}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Behaviors */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              <CardTitle>Behaviors</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Preferred Channels</p>
              <div className="flex flex-wrap gap-2">
                {icp.behavioral_patterns.preferred_channels.map((channel, i) => (
                  <Badge key={i} variant="emerald">{channel}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Content Types</p>
              <div className="flex flex-wrap gap-2">
                {icp.behavioral_patterns.content_types.map((type, i) => (
                  <Badge key={i} variant="secondary">{type}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Purchase Behavior</p>
              <p className="text-sm text-foreground">{icp.behavioral_patterns.purchase_behaviors.join(', ')}</p>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Decision Process</p>
              <p className="text-sm text-foreground">{icp.behavioral_patterns.decision_making_process}</p>
            </div>
          </CardContent>
        </Card>

        {/* Pain Points */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <CardTitle>Pain Points</CardTitle>
            </div>
            <CardDescription>Challenges your ICP faces daily</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {icp.pain_points.map((pain, i) => (
              <div key={i} className="p-3 rounded-lg bg-background-secondary">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-foreground">{pain.pain}</p>
                  <Badge variant={pain.severity >= 8 ? 'danger' : 'secondary'} className="text-xs">
                    Severity {pain.severity}/10
                  </Badge>
                </div>
                <p className="text-xs text-foreground-muted">{pain.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Firmographics */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-500" />
              <CardTitle>Firmographics</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Values</p>
              <div className="flex flex-wrap gap-2">
                {icp.psychographic_profile.values.map((value, i) => (
                  <Badge key={i} variant="secondary">{value}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Interests</p>
              <div className="flex flex-wrap gap-2">
                {icp.psychographic_profile.interests.map((interest, i) => (
                  <Badge key={i} variant="secondary">{interest}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Personality</p>
              <div className="flex flex-wrap gap-2">
                {icp.psychographic_profile.personality_traits.map((trait, i) => (
                  <Badge key={i} variant="emerald">{trait}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Buying Triggers</p>
              <div className="space-y-1">
                {icp.buying_triggers.map((trigger, i) => (
                  <p key={i} className="text-sm text-foreground">• {trigger}</p>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Media Consumption */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-500" />
            <CardTitle>Media Consumption</CardTitle>
          </div>
          <CardDescription>Where your ICP gets their information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Social Platforms</p>
              <div className="flex flex-wrap gap-1">
                {icp.media_consumption.social_platforms.map((platform, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">{platform}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Blogs</p>
              <div className="flex flex-wrap gap-1">
                {icp.media_consumption.blogs.map((blog, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">{blog}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Newsletters</p>
              <div className="flex flex-wrap gap-1">
                {icp.media_consumption.newsletters.map((news, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">{news}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-foreground-muted uppercase tracking-wider mb-2">Podcasts</p>
              <div className="flex flex-wrap gap-1">
                {icp.media_consumption.podcasts.map((podcast, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">{podcast}</Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
