'use client'

import * as React from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ChevronRight, CreditCard, Download, ExternalLink, Check } from 'lucide-react'

const plans = [
  {
    id: 'starter',
    name: 'Starter',
    monthly_price: 99,
    annual_price: 990,
    features: ['5 campaigns', '1,000 leads', '200 emails/day', 'SEO', 'Content AI'],
    limits: { campaigns: 5, leads: 1000, emails_per_day: 200 },
    current: false,
  },
  {
    id: 'growth',
    name: 'Growth',
    monthly_price: 249,
    annual_price: 2490,
    features: ['20 campaigns', '10,000 leads', '1,000 emails/day', 'Google Ads', 'LinkedIn Ads', 'Email Sequences', 'Optimization Agent'],
    limits: { campaigns: 20, leads: 10000, emails_per_day: 1000 },
    current: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthly_price: 799,
    annual_price: 7990,
    features: ['Unlimited everything', 'Custom integrations', 'API access', 'Dedicated support', 'SLA 99.9%'],
    limits: { campaigns: -1, leads: -1, emails_per_day: -1 },
    current: false,
  },
]

const invoices = [
  { id: 'inv_001', date: '2026-03-01', amount: 249, status: 'paid' },
  { id: 'inv_002', date: '2026-02-01', amount: 249, status: 'paid' },
  { id: 'inv_003', date: '2026-01-01', amount: 249, status: 'paid' },
  { id: 'inv_004', date: '2025-12-01', amount: 249, status: 'paid' },
]

export default function BillingPage() {
  const currentPlan = plans.find((p) => p.current)!

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Billing & Subscription</h1>
        <p className="text-foreground-muted mt-1">Manage your subscription and invoices</p>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle>Current Plan</CardTitle>
          <CardDescription>Your active subscription</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-6 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-xl font-bold text-foreground">{currentPlan.name}</h3>
                <Badge variant="emerald">Active</Badge>
              </div>
              <p className="text-foreground-muted mt-1">
                ${currentPlan.monthly_price}/month • Renews on Apr 1, 2026
              </p>
              <div className="flex items-center gap-4 mt-3 text-sm text-foreground-muted">
                <span>{currentPlan.limits.campaigns} campaigns</span>
                <span>{currentPlan.limits.leads.toLocaleString()} leads</span>
                <span>{currentPlan.limits.emails_per_day} emails/day</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" className="gap-2" onClick={() => window.open('/api/billing/portal', '_blank')}>
                <ExternalLink className="w-4 h-4" />
                Manage Subscription
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Available Plans */}
      <Card>
        <CardHeader>
          <CardTitle>Available Plans</CardTitle>
          <CardDescription>Upgrade or downgrade your subscription</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`p-6 rounded-lg border-2 ${
                  plan.current ? 'border-emerald-500 bg-emerald-500/5' : 'border-border'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-foreground">{plan.name}</h4>
                  {plan.current && <Badge variant="emerald">Current</Badge>}
                </div>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-foreground">${plan.monthly_price}</span>
                  <span className="text-foreground-muted">/month</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-foreground-muted">
                      <Check className="w-4 h-4 text-emerald-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
                {!plan.current && (
                  <Button
                    variant={plan.id === 'enterprise' ? 'outline' : 'primary'}
                    className="w-full"
                    onClick={() => window.open(`/api/billing/checkout?plan=${plan.id}`, '_blank')}
                  >
                    {plan.monthly_price > currentPlan.monthly_price ? 'Upgrade' : 'Downgrade'}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Method</CardTitle>
          <CardDescription>Your payment information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 rounded-lg bg-background-secondary">
            <div className="flex items-center gap-3">
              <div className="w-12 h-8 bg-background rounded flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-foreground-muted" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">•••• •••• •••• 4242</p>
                <p className="text-xs text-foreground-muted">Expires 12/2027</p>
              </div>
            </div>
            <Button variant="outline" size="sm">Update</Button>
          </div>
        </CardContent>
      </Card>

      {/* Invoice History */}
      <Card>
        <CardHeader>
          <CardTitle>Invoice History</CardTitle>
          <CardDescription>Your past billing history</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-sm font-medium text-foreground-muted">Invoice</th>
                  <th className="text-left p-3 text-sm font-medium text-foreground-muted">Date</th>
                  <th className="text-left p-3 text-sm font-medium text-foreground-muted">Amount</th>
                  <th className="text-left p-3 text-sm font-medium text-foreground-muted">Status</th>
                  <th className="text-right p-3 text-sm font-medium text-foreground-muted">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-border last:border-0">
                    <td className="p-3 text-sm text-foreground">{invoice.id}</td>
                    <td className="p-3 text-sm text-foreground">{new Date(invoice.date).toLocaleDateString()}</td>
                    <td className="p-3 text-sm text-foreground">${invoice.amount}</td>
                    <td className="p-3">
                      <Badge variant="emerald">{invoice.status}</Badge>
                    </td>
                    <td className="p-3 text-right">
                      <Button variant="ghost" size="sm" className="gap-1">
                        <Download className="w-4 h-4" />
                        PDF
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
