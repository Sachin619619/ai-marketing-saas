'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  Bell,
  Check,
  CheckCheck,
  Megaphone,
  Users,
  DollarSign,
  AlertCircle,
  TrendingUp,
  Mail,
  Calendar,
} from 'lucide-react'

const mockNotifications = [
  {
    id: '1',
    type: 'campaign_alert',
    title: 'Campaign Performance Alert',
    message: 'Q1 LinkedIn Brand Awareness campaign has exceeded 10,000 impressions',
    read: false,
    created_at: '2026-03-26T10:30:00',
    icon: Megaphone,
    iconColor: 'text-emerald-400',
  },
  {
    id: '2',
    type: 'lead_alert',
    title: 'New Hot Lead',
    message: 'Sarah Chen (VP Marketing at TechCorp) reached score A - 85 points',
    read: false,
    created_at: '2026-03-26T09:15:00',
    icon: Users,
    iconColor: 'text-blue-400',
  },
  {
    id: '3',
    type: 'billing',
    title: 'Payment Successful',
    message: 'Your March subscription payment of $249 was processed successfully',
    read: true,
    created_at: '2026-03-26T08:00:00',
    icon: DollarSign,
    iconColor: 'text-amber-400',
  },
  {
    id: '4',
    type: 'optimization',
    title: 'Optimization Applied',
    message: 'Budget increased by 20% for Google Search - SaaS Keywords campaign based on ROAS improvement',
    read: true,
    created_at: '2026-03-25T16:45:00',
    icon: TrendingUp,
    iconColor: 'text-purple-400',
  },
  {
    id: '5',
    type: 'campaign_alert',
    title: 'Campaign Paused',
    message: 'LinkedIn Lead Gen - Free Trial campaign was automatically paused due to low CTR',
    read: true,
    created_at: '2026-03-25T14:30:00',
    icon: AlertCircle,
    iconColor: 'text-red-400',
  },
  {
    id: '6',
    type: 'email',
    title: 'Email Sequence Completed',
    message: '5 leads completed the New Lead Nurture sequence with 68% completion rate',
    read: true,
    created_at: '2026-03-25T10:00:00',
    icon: Mail,
    iconColor: 'text-cyan-400',
  },
  {
    id: '7',
    type: 'campaign_alert',
    title: 'Weekly Report Ready',
    message: 'Your weekly marketing performance report for Mar 17-23 is ready to view',
    read: true,
    created_at: '2026-03-24T08:00:00',
    icon: Calendar,
    iconColor: 'text-emerald-400',
  },
]

export default function NotificationsPage() {
  const [notifications, setNotifications] = React.useState(mockNotifications)
  const [filter, setFilter] = React.useState<'all' | 'unread'>('all')

  const unreadCount = notifications.filter((n) => !n.read).length

  const filteredNotifications = React.useMemo(() => {
    if (filter === 'unread') return notifications.filter((n) => !n.read)
    return notifications
  }, [notifications, filter])

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          <p className="text-foreground-muted mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={handleMarkAllAsRead} className="gap-2">
            <CheckCheck className="w-4 h-4" />
            Mark All as Read
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
            filter === 'all'
              ? 'bg-emerald-500 text-white'
              : 'bg-background-secondary text-foreground-muted hover:text-foreground'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
            filter === 'unread'
              ? 'bg-emerald-500 text-white'
              : 'bg-background-secondary text-foreground-muted hover:text-foreground'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* Notifications List */}
      <div className="space-y-2">
        {filteredNotifications.map((notification) => {
          const Icon = notification.icon
          return (
            <Card
              key={notification.id}
              className={`transition-all ${
                !notification.read ? 'border-emerald-500/30 bg-emerald-500/5' : ''
              } hover:border-emerald-500/50`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-10 h-10 rounded-lg bg-background-secondary flex items-center justify-center flex-shrink-0`}
                  >
                    <Icon className={`w-5 h-5 ${notification.iconColor}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className={`text-sm ${!notification.read ? 'font-medium text-foreground' : 'text-foreground'}`}>
                          {notification.title}
                        </p>
                        <p className="text-sm text-foreground-muted mt-0.5">{notification.message}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-xs text-foreground-subtle whitespace-nowrap">
                          {getTimeAgo(notification.created_at)}
                        </span>
                        {!notification.read && (
                          <button
                            onClick={() => handleMarkAsRead(notification.id)}
                            className="p-1 rounded hover:bg-background-secondary transition-colors"
                            title="Mark as read"
                          >
                            <Check className="w-4 h-4 text-emerald-400" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}

        {filteredNotifications.length === 0 && (
          <div className="text-center py-12">
            <Bell className="w-12 h-12 text-foreground-muted mx-auto mb-4" />
            <p className="text-foreground-muted">
              {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
