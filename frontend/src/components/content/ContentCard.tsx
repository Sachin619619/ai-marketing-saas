'use client'

import * as React from 'react'
import { clsx } from 'clsx'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent } from '@/components/ui/Card'
import { Calendar, Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'

export type ContentType = 'blog_post' | 'linkedin_post' | 'ad_copy'

interface ContentCardProps {
  id: string
  title: string
  type: ContentType
  status: 'draft' | 'published' | 'scheduled'
  createdAt: string
  preview: string
  onEdit?: (id: string) => void
  onDelete?: (id: string) => void
  onClick?: (id: string) => void
}

const typeConfig: Record<ContentType, { label: string; color: 'emerald' | 'blue' | 'purple' | 'secondary' }> = {
  blog_post: { label: 'Blog Post', color: 'emerald' },
  linkedin_post: { label: 'LinkedIn', color: 'blue' },
  ad_copy: { label: 'Ad Copy', color: 'purple' },
}

const statusConfig: Record<string, { label: string; color: 'emerald' | 'yellow' | 'secondary' }> = {
  draft: { label: 'Draft', color: 'secondary' },
  published: { label: 'Published', color: 'emerald' },
  scheduled: { label: 'Scheduled', color: 'yellow' },
}

export function ContentCard({
  id,
  title,
  type,
  status,
  createdAt,
  preview,
  onEdit,
  onDelete,
  onClick,
}: ContentCardProps) {
  const typeInfo = typeConfig[type]
  const statusInfo = statusConfig[status]

  return (
    <Card
      className="group hover:border-emerald-500/50 transition-all duration-200 cursor-pointer"
      onClick={() => onClick?.(id)}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant={typeInfo.color}>{typeInfo.label}</Badge>
              <Badge variant={statusInfo.color}>{statusInfo.label}</Badge>
            </div>
            <h3 className="font-medium text-foreground truncate">{title}</h3>
            <p className="text-sm text-foreground-muted mt-1 line-clamp-2">{preview}</p>
            <div className="flex items-center gap-4 mt-3 text-xs text-foreground-subtle">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="p-2 rounded-lg text-foreground-subtle hover:text-foreground hover:bg-background-secondary transition-colors opacity-0 group-hover:opacity-100"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit?.(id)}>
                <Pencil className="w-4 h-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem danger onClick={() => onDelete?.(id)}>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  )
}

export default ContentCard
