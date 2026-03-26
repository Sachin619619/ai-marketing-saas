# AI SaaS Marketing Platform — SPEC.md

**Version:** 1.0  
**Last Updated:** 2026-03-26  
**Architecture Style:** Multi-tenant SaaS / React + FastAPI / PostgreSQL / Celery + Redis

---

## Table of Contents

1. [Overview](#1-overview)
2. [Project Structure](#2-project-structure)
3. [Tech Stack](#3-tech-stack)
4. [Database Schema](#4-database-schema)
5. [API Endpoints](#5-api-endpoints)
6. [Frontend Pages & Components](#6-frontend-pages--components)
7. [Core Modules & Agent Workflows](#7-core-modules--agent-workflows)
8. [Third-Party Integrations](#8-third-party-integrations)
9. [Authentication & RBAC](#9-authentication--rbac)
10. [Billing & Subscription](#10-billing--subscription)
11. [Multi-Tenant Architecture](#11-multi-tenant-architecture)
12. [File-by-File Breakdown](#12-file-by-file-breakdown)
13. [Environment Variables](#13-environment-variables)
14. [Deployment](#14-deployment)

---

## 1. Overview

**Product Name:** MarketMind AI  
**Tagline:** Automated Marketing Intelligence for Growth-Driven Businesses

MarketMind AI is a multi-tenant SaaS platform that enables businesses to automate their entire marketing lifecycle—from strategy generation to content creation, ad campaign management, email outreach, lead capture, and continuous optimization via AI agents.

### 1.1 Key Value Propositions

- **Zero-Config Onboarding:** Businesses sign up, fill a 5-minute form, and receive a complete marketing strategy
- **End-to-End Automation:** SEO, content, ads, email, CRM, analytics, and optimization in one platform
- **AI-First:** Every module is powered by LLMs with structured JSON outputs for auditability
- **Multi-Tenant:** Full data isolation per tenant with scalable architecture
- **Optimization Loop:** Autonomous agent runs every 6 hours to optimize campaigns

### 1.2 User Journey

```
Signup → Onboarding Form → AI ICP Generation →
Strategy Presentation → Module Activation →
Content/Ads/Email Execution → Lead Capture →
Analytics Dashboard → Optimization Agent → Growth Loop
```

### 1.3 User Roles

| Role | Description |
|------|-------------|
| `super_admin` | Platform owner — manages all tenants, billing, system config |
| `tenant_admin` | Client business owner — full access to their own tenant |
| `tenant_member` | Team member — limited access per RBAC |
| `viewer` | Read-only dashboard access |

---

## 2. Project Structure

```
ai-marketing-saas/
├── backend/                          # FastAPI Python Backend
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                  # FastAPI app entry point
│   │   ├── config.py               # Settings from env
│   │   ├── database.py             # SQLAlchemy engine + session
│   │   ├── dependencies.py          # FastAPI dependencies (auth, db)
│   │   ├── models/                  # SQLAlchemy ORM models
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── tenant.py
│   │   │   ├── subscription.py
│   │   │   ├── onboarding.py
│   │   │   ├── strategy.py
│   │   │   ├── content.py
│   │   │   ├── campaign.py
│   │   │   ├── ad_account.py
│   │   │   ├── email_campaign.py
│   │   │   ├── lead.py
│   │   │   ├── analytics.py
│   │   │   ├── optimization.py
│   │   │   └── notification.py
│   │   ├── schemas/                 # Pydantic request/response models
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── tenant.py
│   │   │   ├── onboarding.py
│   │   │   ├── strategy.py
│   │   │   ├── content.py
│   │   │   ├── campaign.py
│   │   │   ├── email.py
│   │   │   ├── lead.py
│   │   │   ├── analytics.py
│   │   │   └── common.py
│   │   ├── routers/                 # FastAPI API routers
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── tenants.py
│   │   │   ├── onboarding.py
│   │   │   ├── strategy.py
│   │   │   ├── content.py
│   │   │   ├── campaigns.py
│   │   │   ├── ads.py
│   │   │   ├── email.py
│   │   │   ├── leads.py
│   │   │   ├── analytics.py
│   │   │   ├── optimization.py
│   │   │   ├── billing.py
│   │   │   ├── notifications.py
│   │   │   └── admin.py
│   │   ├── services/                # Business logic
│   │   │   ├── __init__.py
│   │   │   ├── auth_service.py
│   │   │   ├── onboarding_service.py
│   │   │   ├── strategy_service.py
│   │   │   ├── content_service.py
│   │   │   ├── campaign_service.py
│   │   │   ├── ad_service.py
│   │   │   ├── email_service.py
│   │   │   ├── lead_service.py
│   │   │   ├── analytics_service.py
│   │   │   ├── optimization_service.py
│   │   │   ├── billing_service.py
│   │   │   └── notification_service.py
│   │   ├── agents/                  # AI Agent logic (Celery tasks)
│   │   │   ├── __init__.py
│   │   │   ├── data_collection.py  # Google Trends, competitor analysis
│   │   │   ├── strategy_generator.py
│   │   │   ├── content_generator.py
│   │   │   ├── optimizer.py
│   │   │   └── email_sequencer.py
│   │   ├── integrations/            # Third-party API clients
│   │   │   ├── __init__.py
│   │   │   ├── google_ads.py
│   │   │   ├── linkedin_ads.py
│   │   │   ├── openai_client.py
│   │   │   ├── claude_client.py
│   │   │   ├── stripe_client.py
│   │   │   ├── razorpay_client.py
│   │   │   ├── google_trends.py
│   │   │   ├── email_provider.py    # SendGrid / AWS SES
│   │   │   └── serpapi_client.py    # SEO keyword research
│   │   ├── middleware/
│   │   │   ├── __init__.py
│   │   │   ├── tenant_middleware.py
│   │   │   └── rate_limiter.py
│   │   └── utils/
│   │       ├── __init__.py
│   │       ├── json_helper.py
│   │       ├── validators.py
│   │       └── crypto.py
│   ├── alembic/                     # DB migrations
│   │   ├── env.py
│   │   └── versions/
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── conftest.py
│   │   ├── test_auth.py
│   │   ├── test_onboarding.py
│   │   ├── test_strategy.py
│   │   ├── test_content.py
│   │   ├── test_campaigns.py
│   │   └── test_leads.py
│   ├── celery_worker.py             # Celery app entry point
│   ├── requirements.txt
│   ├── Dockerfile
│   └── docker-compose.yml
│
├── frontend/                        # React + TypeScript Frontend
│   ├── public/
│   │   ├── index.html
│   │   └── favicon.ico
│   ├── src/
│   │   ├── __init__.py             # (not applicable, but kept for structure)
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── index.css
│   │   ├── api/                    # API client layer
│   │   │   ├── client.ts           # Axios instance with interceptors
│   │   │   ├── auth.ts
│   │   │   ├── onboarding.ts
│   │   │   ├── strategy.ts
│   │   │   ├── content.ts
│   │   │   ├── campaigns.ts
│   │   │   ├── ads.ts
│   │   │   ├── email.ts
│   │   │   ├── leads.ts
│   │   │   ├── analytics.ts
│   │   │   ├── billing.ts
│   │   │   └── notifications.ts
│   │   ├── components/              # Shared UI components
│   │   │   ├── __init__.py
│   │   │   ├── common/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Select.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Spinner.tsx
│   │   │   │   ├── Toast.tsx
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Badge.tsx
│   │   │   │   ├── Table.tsx
│   │   │   │   ├── Pagination.tsx
│   │   │   │   ├── DatePicker.tsx
│   │   │   │   └── index.ts
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Footer.tsx
│   │   │   │   ├── MainLayout.tsx
│   │   │   │   └── AppShell.tsx
│   │   │   └── charts/
│   │   │       ├── LineChart.tsx
│   │   │       ├── BarChart.tsx
│   │   │       ├── PieChart.tsx
│   │   │       └── FunnelChart.tsx
│   │   ├── pages/                  # Page-level components
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.tsx
│   │   │   │   ├── RegisterPage.tsx
│   │   │   │   └── ForgotPasswordPage.tsx
│   │   │   ├── onboarding/
│   │   │   │   ├── OnboardingWizard.tsx
│   │   │   │   ├── StepBusinessInfo.tsx
│   │   │   │   ├── StepAudience.tsx
│   │   │   │   ├── StepBudget.tsx
│   │   │   │   └── StepGoals.tsx
│   │   │   │   └── OnboardingResultPage.tsx
│   │   │   ├── dashboard/
│   │   │   │   └── DashboardPage.tsx
│   │   │   ├── strategy/
│   │   │   │   ├── StrategyOverviewPage.tsx
│   │   │   │   └── StrategyDetailPage.tsx
│   │   │   ├── content/
│   │   │   │   ├── ContentListPage.tsx
│   │   │   │   ├── ContentEditorPage.tsx
│   │   │   │   ├── BlogPostEditor.tsx
│   │   │   │   ├── LinkedInPostEditor.tsx
│   │   │   │   └── AdCopyEditor.tsx
│   │   │   ├── campaigns/
│   │   │   │   ├── CampaignListPage.tsx
│   │   │   │   └── CampaignDetailPage.tsx
│   │   │   ├── ads/
│   │   │   │   ├── AdAccountsPage.tsx
│   │   │   │   ├── GoogleAdsManager.tsx
│   │   │   │   ├── LinkedInAdsManager.tsx
│   │   │   │   └── ABTestPanel.tsx
│   │   │   ├── email/
│   │   │   │   ├── EmailCampaignListPage.tsx
│   │   │   │   ├── EmailComposerPage.tsx
│   │   │   │   ├── SequenceBuilderPage.tsx
│   │   │   │   └── EmailAnalyticsPage.tsx
│   │   │   ├── leads/
│   │   │   │   ├── LeadListPage.tsx
│   │   │   │   ├── LeadDetailPage.tsx
│   │   │   │   ├── LeadScoringPage.tsx
│   │   │   │   └── LeadCapturePage.tsx
│   │   │   ├── analytics/
│   │   │   │   ├── AnalyticsDashboardPage.tsx
│   │   │   │   ├── AttributionPage.tsx
│   │   │   │   └── CustomReportPage.tsx
│   │   │   ├── optimization/
│   │   │   │   └── OptimizationLogPage.tsx
│   │   │   ├── billing/
│   │   │   │   ├── BillingPage.tsx
│   │   │   │   ├── SubscriptionPage.tsx
│   │   │   │   └── InvoiceListPage.tsx
│   │   │   ├── settings/
│   │   │   │   ├── GeneralSettingsPage.tsx
│   │   │   │   ├── TeamMembersPage.tsx
│   │   │   │   ├── IntegrationsPage.tsx
│   │   │   │   └── NotificationSettingsPage.tsx
│   │   │   └── admin/
│   │   │       ├── AdminDashboardPage.tsx
│   │   │       ├── TenantManagementPage.tsx
│   │   │       └── SystemHealthPage.tsx
│   │   ├── hooks/                   # Custom React hooks
│   │   │   ├── useAuth.ts
│   │   │   ├── useTenant.ts
│   │   │   ├── useToast.ts
│   │   │   ├── usePagination.ts
│   │   │   ├── useWebSocket.ts
│   │   │   └── useOptimizer.ts
│   │   ├── context/                # React context providers
│   │   │   ├── AuthContext.tsx
│   │   │   ├── TenantContext.tsx
│   │   │   ├── ToastContext.tsx
│   │   │   └── ThemeContext.tsx
│   │   ├── store/                  # State management (Zustand)
│   │   │   ├── authStore.ts
│   │   │   ├── tenantStore.ts
│   │   │   ├── contentStore.ts
│   │   │   ├── campaignStore.ts
│   │   │   ├── leadStore.ts
│   │   │   └── analyticsStore.ts
│   │   ├── types/                  # TypeScript type definitions
│   │   │   ├── api.ts
│   │   │   ├── user.ts
│   │   │   ├── tenant.ts
│   │   │   ├── strategy.ts
│   │   │   ├── content.ts
│   │   │   ├── campaign.ts
│   │   │   ├── lead.ts
│   │   │   └── analytics.ts
│   │   ├── utils/                  # Utility functions
│   │   │   ├── formatters.ts
│   │   │   ├── validators.ts
│   │   │   ├── dateUtils.ts
│   │   │   └── constants.ts
│   │   └── router/                 # React Router setup
│   │       ├── AppRouter.tsx
│   │       └── ProtectedRoute.tsx
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── Dockerfile
│   └── docker-compose.yml
│
├── infrastructure/
│   ├── docker/
│   │   ├── backend.Dockerfile
│   │   ├── frontend.Dockerfile
│   │   ├── celery.Dockerfile
│   │   ├── nginx.conf
│   │   └── docker-compose.prod.yml
│   ├── terraform/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   ├── outputs.tf
│   │   └── modules/
│   │       ├── ecs/
│   │       ├── rds/
│   │       ├── elasticache/
│   │       ├── s3/
│   │       └── cloudfront/
│   └── k8s/
│       ├── backend-deployment.yaml
│       ├── frontend-deployment.yaml
│       ├── celery-deployment.yaml
│       ├── redis-deployment.yaml
│       └── ingress.yaml
│
├── scripts/
│   ├── create_admin.py
│   ├── seed_data.py
│   ├── run_migrations.sh
│   └── setup_google_ads.sh
│
├── docs/
│   ├── API.md
│   ├── DEPLOYMENT.md
│   ├── AGENTS.md
│   └── INTEGRATIONS.md
│
├── .env.example
├── .gitignore
├── README.md
└── SPEC.md
```

---

## 3. Tech Stack

### 3.1 Backend

| Component | Technology | Version |
|-----------|------------|---------|
| Framework | FastAPI | 0.110+ |
| Language | Python | 3.11+ |
| ORM | SQLAlchemy | 2.0+ |
| Migrations | Alembic | 1.13+ |
| Validation | Pydantic | 2.0+ |
| Task Queue | Celery | 5.3+ |
| Message Broker | Redis | 7.0+ |
| Cache | Redis | 7.0+ |
| Auth | python-jose + passlib | JWT |
| Rate Limiting | slowapi | 0.1+ |
| WebSocket | fastapi-websocket | 0.1+ |
| CORS | fastapi-cors | 0.1+ |
| Testing | pytest + pytest-asyncio | 8.0+ |
| Linting | ruff | 0.3+ |
| Type Checking | mypy | 1.8+ |

### 3.2 Frontend

| Component | Technology | Version |
|-----------|------------|---------|
| Framework | React | 18.3+ |
| Language | TypeScript | 5.4+ |
| Build Tool | Vite | 5.2+ |
| Router | React Router | 6.22+ |
| State | Zustand | 4.5+ |
| HTTP Client | Axios | 1.6+ |
| Forms | React Hook Form + Zod | 7.0+ |
| UI Library | Tailwind CSS + shadcn/ui | 3.4+ |
| Charts | Recharts | 2.12+ |
| Tables | TanStack Table | 8.15+ |
| Date | date-fns | 3.3+ |
| Icons | Lucide React | 0.372+ |
| Testing | Vitest + React Testing Library | 1.2+ |
| Linting | ESLint | 8.57+ |

### 3.3 Database & Infrastructure

| Component | Technology |
|-----------|------------|
| Primary DB | PostgreSQL 15+ |
| Connection Pool | PgBouncer |
| Object Storage | AWS S3 / GCS |
| CDN | CloudFront / Cloudflare |
| Search | PostgreSQL full-text / Meilisearch |
| Monitoring | Prometheus + Grafana |
| Logging | ELK Stack |
| Error Tracking | Sentry |
| uptime | Better Uptime |

### 3.4 AI / ML

| Component | Technology |
|-----------|------------|
| Primary LLM | OpenAI GPT-4o |
| Secondary LLM | Anthropic Claude 3.5 Sonnet |
| Embeddings | OpenAI text-embedding-3 |
| SEO Research | SerpAPI (Google Trends, keyword data) |
| Content Optimization | Clearscope / SurferSEO API |

### 3.5 Third-Party Integrations

| Service | Purpose |
|---------|---------|
| Google Ads API | Campaign creation, management, reporting |
| LinkedIn Ads API | Campaign creation, management, reporting |
| Stripe | Subscription billing, invoices, webhooks |
| Razorpay | Alternative payment gateway (India) |
| SendGrid / AWS SES | Transactional + marketing email |
| Google Search Console | SEO performance data |
| Meta Business | Facebook/Instagram ad integration |
| Twitter/X API | Social posting |

---

## 4. Database Schema

### 4.1 ER Diagram Overview

```
tenants ──┬── users ──┬── user_roles ── roles
          │           └── audit_logs
          ├── subscriptions
          ├── onboarding_responses
          ├── strategies
          │   ├── strategy_channels ── channel_allocations
          │   └── funnel_steps
          ├── contents ── content_versions
          ├── campaigns ──┬── ad_groups
          │               └── ads
          ├── email_campaigns ─── email_sequences ─── email_sequence_steps
          │                    └── email_events
          ├── leads ──┬── lead_activities
          │           └── lead_scores
          └── analytics_events
```

### 4.2 Table Definitions

#### `tenants`

Primary multi-tenant root table.

```sql
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    domain VARCHAR(255),
    logo_url TEXT,
    plan VARCHAR(50) DEFAULT 'free_trial',
    status VARCHAR(20) DEFAULT 'active', -- active, suspended, cancelled
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `users`

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    avatar_url TEXT,
    is_super_admin BOOLEAN DEFAULT FALSE,
    status VARCHAR(20) DEFAULT 'active', -- active, inactive, pending
    email_verified BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_users_tenant_id ON users(tenant_id);
CREATE INDEX idx_users_email ON users(email);
```

#### `roles`

```sql
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- tenant_admin, tenant_member, viewer
    permissions JSONB NOT NULL DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_roles_tenant_id ON roles(tenant_id);
```

#### `user_roles`

```sql
CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, role_id)
);
```

#### `subscriptions`

```sql
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID UNIQUE REFERENCES tenants(id) ON DELETE CASCADE,
    plan_id VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'active', -- active, cancelled, past_due, trialing
    billing_period VARCHAR(20) DEFAULT 'monthly', -- monthly, annual
    stripe_subscription_id VARCHAR(255),
    stripe_customer_id VARCHAR(255),
    razorpay_subscription_id VARCHAR(255),
    current_period_start TIMESTAMPTZ,
    current_period_end TIMESTAMPTZ,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `plans`

```sql
CREATE TABLE plans (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    monthly_price_cents INTEGER NOT NULL,
    annual_price_cents INTEGER NOT NULL,
    features JSONB NOT NULL DEFAULT '{}',
    limits JSONB NOT NULL DEFAULT '{}', -- e.g. {"campaigns": 5, "leads": 1000}
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Default plans
INSERT INTO plans (id, name, monthly_price_cents, annual_price_cents, features, limits) VALUES
('free_trial', 'Free Trial', 0, 0, '{"days": 14}', '{"campaigns": 2, "leads": 100, "emails_per_day": 50}'),
('starter', 'Starter', 9900, 99000, '{"seo": true, "content": true}', '{"campaigns": 5, "leads": 1000, "emails_per_day": 200}'),
('growth', 'Growth', 24900, 249000, '{"seo": true, "content": true, "ads": true, "email": true}', '{"campaigns": 20, "leads": 10000, "emails_per_day": 1000}'),
('enterprise', 'Enterprise', 79900, 799000, '{"unlimited": true}', '{}');
```

#### `onboarding_responses`

Captures the onboarding form data.

```sql
CREATE TABLE onboarding_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID UNIQUE REFERENCES tenants(id) ON DELETE CASCADE,
    business_name VARCHAR(255),
    business_type VARCHAR(100),
    industry VARCHAR(100),
    business_description TEXT,
    target_audience_description TEXT,
    audience_age_range VARCHAR(50),
    audience_locations TEXT[],
    audience_interests TEXT[],
    pain_points TEXT[],
    competitors TEXT[],
    monthly_marketing_budget_cents INTEGER,
    primary_goals TEXT[],
    secondary_goals TEXT[],
    preferred_channels TEXT[],
    current_marketing_channels TEXT[],
    has_google_ads_account BOOLEAN DEFAULT FALSE,
    has_linkedin_ads_account BOOLEAN DEFAULT FALSE,
    has_analytics BOOLEAN DEFAULT FALSE,
    icp_json JSONB, -- AI-generated ICP
    completion_status VARCHAR(20) DEFAULT 'in_progress',
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `strategies`

AI-generated marketing strategy.

```sql
CREATE TABLE strategies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    summary TEXT,
    icp_json JSONB NOT NULL, -- Ideal Customer Profile
    funnel_plan JSONB NOT NULL, -- Array of funnel stages
    channel_allocations JSONB NOT NULL, -- Budget/time allocation per channel
    recommended_tools JSONB DEFAULT '[]',
    timeline_weeks INTEGER,
    kpis JSONB DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'draft', -- draft, approved, active, archived
    generated_by VARCHAR(20) DEFAULT 'ai', -- ai, manual
    version INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_strategies_tenant_id ON strategies(tenant_id);
```

#### `funnel_steps`

```sql
CREATE TABLE funnel_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    strategy_id UUID REFERENCES strategies(id) ON DELETE CASCADE,
    step_order INTEGER NOT NULL,
    name VARCHAR(255) NOT NULL,
    stage VARCHAR(50) NOT NULL, -- awareness, consideration, conversion, retention
    description TEXT,
    target_actions TEXT[],
    recommended_channels TEXT[],
    kpis JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `channel_allocations`

```sql
CREATE TABLE channel_allocations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    strategy_id UUID REFERENCES strategies(id) ON DELETE CASCADE,
    channel VARCHAR(50) NOT NULL, -- google_ads, linkedin_ads, seo, content, email, social
    budget_percentage DECIMAL(5,2) NOT NULL,
    expected_outcomes JSONB DEFAULT '{}',
    priority INTEGER DEFAULT 1,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `contents`

```sql
CREATE TABLE contents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    strategy_id UUID REFERENCES strategies(id) ON DELETE SET NULL,
    content_type VARCHAR(50) NOT NULL, -- blog_post, linkedin_post, ad_copy, email_template, social_post
    title VARCHAR(500),
    body TEXT NOT NULL,
    meta_description TEXT,
    target_keyword VARCHAR(255),
    target_channel VARCHAR(100),
    status VARCHAR(20) DEFAULT 'draft', -- draft, scheduled, published, archived
    scheduled_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,
    version INTEGER DEFAULT 1,
    parent_content_id UUID REFERENCES contents(id) ON DELETE SET NULL, -- for versioning
    metadata JSONB DEFAULT '{}', -- word_count, reading_time, seo_score, etc.
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_contents_tenant_id ON contents(tenant_id);
CREATE INDEX idx_contents_type ON contents(content_type);
CREATE INDEX idx_contents_status ON contents(status);
```

#### `content_versions`

```sql
CREATE TABLE content_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_id UUID REFERENCES contents(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    title VARCHAR(500),
    body TEXT NOT NULL,
    change_summary TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_content_versions_content_id ON content_versions(content_id);
```

#### `campaigns`

```sql
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    strategy_id UUID REFERENCES strategies(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    campaign_type VARCHAR(50) NOT NULL, -- google_ads, linkedin_ads, email, content, seo
    status VARCHAR(20) DEFAULT 'draft', -- draft, active, paused, completed, archived
    budget_daily_cents INTEGER,
    budget_total_cents INTEGER,
    start_date DATE,
    end_date DATE,
    targeting JSONB DEFAULT '{}',
    ad_network VARCHAR(50),
    campaign_metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_campaigns_tenant_id ON campaigns(tenant_id);
CREATE INDEX idx_campaigns_status ON campaigns(status);
```

#### `ad_groups`

```sql
CREATE TABLE ad_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    bid_strategy VARCHAR(50),
    bids JSONB DEFAULT '{}',
    targeting JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `ads`

```sql
CREATE TABLE ads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ad_group_id UUID REFERENCES ad_groups(id) ON DELETE CASCADE,
    campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    ad_type VARCHAR(50) NOT NULL, -- search_ad, display_ad, video_ad, carousel, linkedin_message_ad
    headline VARCHAR(500),
    description TEXT,
    final_url TEXT,
    display_url TEXT,
    creative_json JSONB DEFAULT '{}', -- images, videos, etc.
    status VARCHAR(20) DEFAULT 'draft',
    ab_test_variant VARCHAR(10), -- control, variant_a, variant_b, variant_c
    impressions_count INTEGER DEFAULT 0,
    clicks_count INTEGER DEFAULT 0,
    conversions_count INTEGER DEFAULT 0,
    cost_cents INTEGER DEFAULT 0,
    ctr DECIMAL(8,4) DEFAULT 0,
    cpc_cents DECIMAL(10,2) DEFAULT 0,
    conversion_rate DECIMAL(6,4) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_ads_campaign_id ON ads(campaign_id);
CREATE INDEX idx_ads_ab_test ON ads(ab_test_variant);
```

#### `email_campaigns`

```sql
CREATE TABLE email_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    campaign_type VARCHAR(50) NOT NULL, -- cold_email, newsletter, nurture_sequence, re_engagement
    status VARCHAR(20) DEFAULT 'draft',
    subject_line VARCHAR(500),
    from_name VARCHAR(255),
    from_email VARCHAR(255),
    target_segment JSONB DEFAULT '{}',
    schedule_type VARCHAR(20) DEFAULT 'immediate', -- immediate, scheduled, intelligent
    scheduled_at TIMESTAMPTZ,
    stats_json JSONB DEFAULT '{"sent": 0, "delivered": 0, "opens": 0, "clicks": 0, "replies": 0, "bounces": 0, "unsubscribes": 0}',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_email_campaigns_tenant_id ON email_campaigns(tenant_id);
```

#### `email_sequences`

```sql
CREATE TABLE email_sequences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    trigger_type VARCHAR(50) DEFAULT 'manual', -- manual, lead_created, form_submit, campaign_enrolled
    trigger_data JSONB DEFAULT '{}',
    steps JSONB DEFAULT '[]', -- Array of {step_order, delay_days, subject, body, variant}
    status VARCHAR(20) DEFAULT 'active',
    total_enrollments INTEGER DEFAULT 0,
    completion_rate DECIMAL(5,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `email_sequence_enrollments`

```sql
CREATE TABLE email_sequence_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sequence_id UUID REFERENCES email_sequences(id) ON DELETE CASCADE,
    lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
    current_step INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active', -- active, completed, unsubscribed, bounced
    enrolled_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    last_email_sent_at TIMESTAMPTZ,
    UNIQUE(sequence_id, lead_id)
);
CREATE INDEX idx_enrollments_sequence_id ON email_sequence_enrollments(sequence_id);
CREATE INDEX idx_enrollments_lead_id ON email_sequence_enrollments(lead_id);
```

#### `email_events`

Tracks every email event for analytics.

```sql
CREATE TABLE email_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    email_campaign_id UUID REFERENCES email_campaigns(id) ON DELETE SET NULL,
    email_sequence_id UUID REFERENCES email_sequences(id) ON DELETE SET NULL,
    lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
    event_type VARCHAR(30) NOT NULL, -- sent, delivered, opened, clicked, replied, bounced, unsubscribed, complained
    event_timestamp TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}', -- ip, user_agent, link_url, etc.
    message_id VARCHAR(255) -- provider's message ID
);
CREATE INDEX idx_email_events_tenant_id ON email_events(tenant_id);
CREATE INDEX idx_email_events_campaign_id ON email_events(email_campaign_id);
CREATE INDEX idx_email_events_lead_id ON email_events(lead_id);
CREATE INDEX idx_email_events_type ON email_events(event_type);
CREATE INDEX idx_email_events_timestamp ON email_events(event_timestamp);
```

#### `leads`

```sql
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    company_name VARCHAR(255),
    job_title VARCHAR(255),
    phone VARCHAR(50),
    linkedin_url TEXT,
    source VARCHAR(100), -- organic, google_ads, linkedin_ads, email, form, import
    utm_source VARCHAR(100),
    utm_medium VARCHAR(100),
    utm_campaign VARCHAR(100),
    utm_content VARCHAR(100),
    utm_term VARCHAR(100),
    landing_page VARCHAR(500),
    referrer_url TEXT,
    country VARCHAR(100),
    city VARCHAR(100),
    industry VARCHAR(100),
    company_size VARCHAR(50),
    lead_score INTEGER DEFAULT 0,
    lead_grade VARCHAR(10), -- A, B, C, D
    lifecycle_stage VARCHAR(50), -- subscriber, lead, mql, sql, opportunity, customer, evangelist
    owner_id UUID REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'new', -- new, contacted, qualified, unqualified, converted, lost
    converted_at TIMESTAMPTZ,
    converted_deal_value_cents INTEGER,
    last_contacted_at TIMESTAMPTZ,
    next_follow_up TIMESTAMPTZ,
    notes TEXT,
    custom_fields JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_leads_tenant_id ON leads(tenant_id);
CREATE INDEX idx_leads_email ON leads(email);
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_score ON leads(lead_score);
CREATE INDEX idx_leads_lifecycle ON leads(lifecycle_stage);
```

#### `lead_activities`

```sql
CREATE TABLE lead_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
    activity_type VARCHAR(50) NOT NULL, -- email_sent, email_opened, email_clicked, email_replied, call, meeting, note, status_change, score_change, assignment
    description TEXT,
    metadata JSONB DEFAULT '{}',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_lead_activities_lead_id ON lead_activities(lead_id);
```

#### `lead_scores`

Tracks lead score changes over time.

```sql
CREATE TABLE lead_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
    score_breakdown JSONB NOT NULL DEFAULT '{}', -- {"demographic": 20, "behavioral": 45, "engagement": 30}
    total_score INTEGER NOT NULL,
    grade VARCHAR(10),
    scoring_model_version VARCHAR(20),
    calculated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `campaigns_leads` (Many-to-Many)

```sql
CREATE TABLE campaigns_leads (
    campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
    first_touch_at TIMESTAMPTZ,
    last_touch_at TIMESTAMPTZ,
    touch_count INTEGER DEFAULT 0,
    revenue_attributed_cents INTEGER DEFAULT 0,
    PRIMARY KEY(campaign_id, lead_id)
);
```

#### `analytics_events`

Raw event tracking for analytics.

```sql
CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB DEFAULT '{}',
    session_id VARCHAR(255),
    user_id UUID REFERENCES users(id),
    lead_id UUID REFERENCES leads(id),
    utm_data JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_analytics_events_tenant_id ON analytics_events(tenant_id);
CREATE INDEX idx_analytics_events_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_created_at ON analytics_events(created_at);
```

#### `optimization_logs`

```sql
CREATE TABLE optimization_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
    optimization_type VARCHAR(50) NOT NULL, -- budget_increase, budget_decrease, pause_ad, scale_campaign, adjust_bid
    action_taken TEXT NOT NULL,
    reasoning TEXT,
    metrics_before JSONB DEFAULT '{}',
    metrics_after JSONB DEFAULT '{}',
    impact_prediction JSONB DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'pending', -- pending, approved, applied, rejected, rolled_back
    auto_apply BOOLEAN DEFAULT FALSE,
    applied_at TIMESTAMPTZ,
    applied_by UUID REFERENCES users(id),
    agent_version VARCHAR(20),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_optimization_logs_tenant_id ON optimization_logs(tenant_id);
CREATE INDEX idx_optimization_logs_campaign_id ON optimization_logs(campaign_id);
```

#### `ad_accounts`

```sql
CREATE TABLE ad_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    platform VARCHAR(30) NOT NULL, -- google_ads, linkedin_ads
    account_id VARCHAR(255) NOT NULL, -- Platform's account ID
    account_name VARCHAR(255),
    access_token TEXT,
    refresh_token TEXT,
    token_expires_at TIMESTAMPTZ,
    customer_id VARCHAR(50), -- Google Ads customer ID (MCC or sub-account)
    status VARCHAR(20) DEFAULT 'active',
    permissions JSONB DEFAULT '[]',
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE UNIQUE INDEX idx_ad_accounts_tenant_platform ON ad_accounts(tenant_id, platform);
```

#### `notifications`

```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- campaign_alert, lead_alert, optimization_action, billing, system
    title VARCHAR(255) NOT NULL,
    message TEXT,
    data JSONB DEFAULT '{}',
    read BOOLEAN DEFAULT FALSE,
    delivered BOOLEAN DEFAULT FALSE,
    delivery_channels TEXT[] DEFAULT ARRAY['in_app'], -- in_app, email, sms, slack
    created_at TIMESTAMPTZ DEFAULT NOW(),
    read_at TIMESTAMPTZ
);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
```

#### `audit_logs`

```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100),
    resource_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_audit_logs_tenant_id ON audit_logs(tenant_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
```

#### `integrations`

```sql
CREATE TABLE integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'disconnected',
    credentials JSONB, -- encrypted
    settings JSONB DEFAULT '{}',
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 5. API Endpoints

### 5.1 Authentication

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/auth/register` | Register new tenant + admin user |
| `POST` | `/api/v1/auth/login` | Login, returns JWT tokens |
| `POST` | `/api/v1/auth/refresh` | Refresh access token |
| `POST` | `/api/v1/auth/logout` | Invalidate refresh token |
| `POST` | `/api/v1/auth/forgot-password` | Send password reset email |
| `POST` | `/api/v1/auth/reset-password` | Reset password with token |
| `POST` | `/api/v1/auth/verify-email` | Verify email address |
| `POST` | `/api/v1/auth/resend-verification` | Resend verification email |
| `GET` | `/api/v1/auth/me` | Get current user profile |

### 5.2 Tenants

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/tenants/me` | Get current tenant info |
| `PATCH` | `/api/v1/tenants/me` | Update tenant settings |
| `GET` | `/api/v1/tenants/me/usage` | Get usage stats vs plan limits |
| `POST` | `/api/v1/tenants/invite-member` | Invite team member |
| `GET` | `/api/v1/tenants/members` | List team members |
| `PATCH` | `/api/v1/tenants/members/{id}` | Update member role |
| `DELETE` | `/api/v1/tenants/members/{id}` | Remove team member |

### 5.3 Onboarding

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/onboarding/start` | Start onboarding flow |
| `PUT` | `/api/v1/onboarding/step/{step}` | Submit onboarding step (business, audience, budget, goals) |
| `GET` | `/api/v1/onboarding/status` | Get onboarding status |
| `POST` | `/api/v1/onboarding/complete` | Trigger ICP generation + strategy |
| `GET` | `/api/v1/onboarding/icp` | Get generated ICP |

### 5.4 Strategy

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/strategies` | List all strategies |
| `POST` | `/api/v1/strategies` | Create new strategy (manual) |
| `GET` | `/api/v1/strategies/{id}` | Get strategy detail |
| `PATCH` | `/api/v1/strategies/{id}` | Update strategy |
| `POST` | `/api/v1/strategies/{id}/regenerate` | Regenerate strategy via AI |
| `GET` | `/api/v1/strategies/{id}/funnel` | Get funnel plan |
| `GET` | `/api/v1/strategies/{id}/channels` | Get channel allocations |
| `POST` | `/api/v1/strategies/{id}/approve` | Approve strategy |

### 5.5 Content

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/content` | List all content (filterable by type, status) |
| `POST` | `/api/v1/content` | Create new content |
| `GET` | `/api/v1/content/{id}` | Get content detail |
| `PATCH` | `/api/v1/content/{id}` | Update content |
| `DELETE` | `/api/v1/content/{id}` | Delete content |
| `POST` | `/api/v1/content/generate` | Generate content via AI (blog, LinkedIn, ad copy) |
| `POST` | `/api/v1/content/{id}/versions` | Save new version |
| `GET` | `/api/v1/content/{id}/versions` | List content versions |
| `POST` | `/api/v1/content/{id}/publish` | Publish content |
| `POST` | `/api/v1/content/{id}/schedule` | Schedule content |
| `GET` | `/api/v1/content/calendar` | Content calendar view |

### 5.6 Campaigns

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/campaigns` | List all campaigns |
| `POST` | `/api/v1/campaigns` | Create campaign |
| `GET` | `/api/v1/campaigns/{id}` | Get campaign detail |
| `PATCH` | `/api/v1/campaigns/{id}` | Update campaign |
| `DELETE` | `/api/v1/campaigns/{id}` | Delete campaign |
| `POST` | `/api/v1/campaigns/{id}/start` | Start/activate campaign |
| `POST` | `/api/v1/campaigns/{id}/pause` | Pause campaign |
| `GET` | `/api/v1/campaigns/{id}/ads` | List ads in campaign |
| `POST` | `/api/v1/campaigns/{id}/ads` | Create ad |
| `GET` | `/api/v1/campaigns/{id}/stats` | Get campaign statistics |

### 5.7 Ads

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/ads/accounts` | List connected ad accounts |
| `POST` | `/api/v1/ads/accounts` | Connect ad account (Google/LinkedIn OAuth) |
| `DELETE` | `/api/v1/ads/accounts/{id}` | Disconnect ad account |
| `GET` | `/api/v1/ads/accounts/{id}/sync` | Sync ad account data |
| `GET` | `/api/v1/ads/campaigns` | List Google/LinkedIn campaigns |
| `POST` | `/api/v1/ads/campaigns` | Create campaign via API |
| `PATCH` | `/api/v1/ads/campaigns/{id}` | Update campaign |
| `GET` | `/api/v1/ads/ab-tests` | List A/B tests |
| `POST` | `/api/v1/ads/ab-tests` | Create A/B test |
| `GET` | `/api/v1/ads/ab-tests/{id}/results` | Get A/B test results |

### 5.8 Email

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/email/campaigns` | List email campaigns |
| `POST` | `/api/v1/email/campaigns` | Create email campaign |
| `GET` | `/api/v1/email/campaigns/{id}` | Get email campaign detail |
| `PATCH` | `/api/v1/email/campaigns/{id}` | Update email campaign |
| `POST` | `/api/v1/email/campaigns/{id}/send` | Send/launch campaign |
| `GET` | `/api/v1/email/campaigns/{id}/stats` | Get campaign stats |
| `GET` | `/api/v1/email/sequences` | List email sequences |
| `POST` | `/api/v1/email/sequences` | Create sequence |
| `GET` | `/api/v1/email/sequences/{id}` | Get sequence detail |
| `PATCH` | `/api/v1/email/sequences/{id}` | Update sequence |
| `POST` | `/api/v1/email/sequences/{id}/enroll` | Enroll leads in sequence |
| `GET` | `/api/v1/email/templates` | List email templates |
| `POST` | `/api/v1/email/templates` | Create template |
| `POST` | `/api/v1/email/generate` | Generate email content via AI |

### 5.9 Leads / CRM

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/leads` | List leads (filterable, sortable, paginated) |
| `POST` | `/api/v1/leads` | Create lead manually |
| `GET` | `/api/v1/leads/{id}` | Get lead detail |
| `PATCH` | `/api/v1/leads/{id}` | Update lead |
| `DELETE` | `/api/v1/leads/{id}` | Delete lead |
| `POST` | `/api/v1/leads/{id}/activities` | Add activity to lead |
| `GET` | `/api/v1/leads/{id}/activities` | Get lead activities |
| `GET` | `/api/v1/leads/{id}/score` | Get lead score breakdown |
| `POST` | `/api/v1/leads/{id}/rescore` | Trigger lead rescore |
| `GET` | `/api/v1/leads/segments` | List lead segments |
| `GET` | `/api/v1/leads/segments/{id}/leads` | Get leads in segment |
| `POST` | `/api/v1/leads/import` | Import leads (CSV) |
| `GET` | `/api/v1/leads/export` | Export leads (CSV) |
| `POST` | `/api/v1/leads/capture` | Public lead capture form endpoint |

### 5.10 Analytics

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/analytics/overview` | Dashboard overview metrics |
| `GET` | `/api/v1/analytics/leads` | Lead analytics (by source, stage, score) |
| `GET` | `/api/v1/analytics/campaigns` | Campaign performance analytics |
| `GET` | `/api/v1/analytics/revenue` | Revenue attribution analytics |
| `GET` | `/api/v1/analytics/conversions` | Conversion funnel analytics |
| `GET` | `/api/v1/analytics/cac` | Customer acquisition cost |
| `GET` | `/api/v1/analytics/roi` | ROI by channel/campaign |
| `GET` | `/api/v1/analytics/trends` | Time-series trend data |
| `GET` | `/api/v1/analytics/realtime` | Real-time active users/events |
| `POST` | `/api/v1/analytics/report` | Generate custom report |
| `GET` | `/api/v1/analytics/report/{id}` | Get custom report result |

### 5.11 Optimization

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/optimization/logs` | List optimization logs |
| `GET` | `/api/v1/optimization/logs/{id}` | Get optimization detail |
| `POST` | `/api/v1/optimization/logs/{id}/approve` | Approve optimization action |
| `POST` | `/api/v1/optimization/logs/{id}/reject` | Reject optimization action |
| `POST` | `/api/v1/optimization/trigger` | Manually trigger optimization run |
| `GET` | `/api/v1/optimization/recommendations` | Get current recommendations |
| `GET` | `/api/v1/optimization/history` | Optimization history + impact |

### 5.12 Billing

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/billing/plans` | List available plans |
| `GET` | `/api/v1/billing/subscription` | Get current subscription |
| `POST` | `/api/v1/billing/subscribe` | Start subscription (Stripe/Razorpay) |
| `POST` | `/api/v1/billing/upgrade` | Upgrade plan |
| `POST` | `/api/v1/billing/downgrade` | Downgrade plan |
| `POST` | `/api/v1/billing/cancel` | Cancel subscription |
| `GET` | `/api/v1/billing/invoices` | List invoices |
| `GET` | `/api/v1/billing/invoices/{id}` | Get invoice detail |
| `POST` | `/api/v1/billing/portal` | Get billing portal URL |
| `POST` | `/api/v1/billing/webhook` | Payment provider webhook |

### 5.13 Notifications

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/notifications` | List notifications |
| `PATCH` | `/api/v1/notifications/{id}/read` | Mark as read |
| `PATCH` | `/api/v1/notifications/read-all` | Mark all as read |
| `DELETE` | `/api/v1/notifications/{id}` | Delete notification |
| `GET` | `/api/v1/notifications/settings` | Get notification preferences |
| `PATCH` | `/api/v1/notifications/settings` | Update notification preferences |

### 5.14 Admin (Super Admin Only)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/admin/tenants` | List all tenants |
| `GET` | `/api/v1/admin/tenants/{id}` | Get tenant detail |
| `PATCH` | `/api/v1/admin/tenants/{id}` | Update tenant |
| `POST` | `/api/v1/admin/tenants/{id}/suspend` | Suspend tenant |
| `GET` | `/api/v1/admin/system/health` | System health metrics |
| `GET` | `/api/v1/admin/system/stats` | Platform-wide statistics |
| `GET` | `/api/v1/admin/audit-logs` | Cross-tenant audit logs |

### 5.15 Webhooks & Events

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/webhooks/lead` | External lead capture webhook |
| `POST` | `/api/v1/webhooks/email` | Email provider webhook (SendGrid bounce/open) |
| `POST` | `/api/v1/webhooks/stripe` | Stripe webhook |
| `POST` | `/api/v1/webhooks/google-ads` | Google Ads conversion webhook |
| `WS` | `/ws/v1/events` | Real-time event stream (auth required) |

---

## 6. Frontend Pages & Components

### 6.1 Page Hierarchy

```
/                          → Marketing site (public)
/login                     → Login
/register                  → Registration
/dashboard                 → Main dashboard (overview)
/onboarding                → Onboarding wizard (multi-step)

# Strategy
/strategy                  → Strategy list
/strategy/:id              → Strategy detail

# Content
/content                   → Content list (filterable by type)
/content/new               → Create content
/content/:id/edit           → Edit content

# Campaigns
/campaigns                 → Campaign list
/campaigns/:id             → Campaign detail

# Ads
/ads/accounts              → Connected ad accounts
/ads/google                → Google Ads manager
/ads/linkedin              → LinkedIn Ads manager

# Email
/email/campaigns           → Email campaigns
/email/sequences           → Email sequences
/email/sequences/:id       → Sequence detail
/email/templates            → Template library
/email/analytics           → Email analytics

# Leads
/leads                     → Lead list (CRM)
/leads/:id                 → Lead detail
/leads/segments             → Segment builder
/leads/import               → Import page

# Analytics
/analytics                 → Analytics dashboard
/analytics/attribution     → Attribution analysis
/analytics/reports         → Custom reports

# Optimization
/optimization              → Optimization logs & recommendations

# Settings
/settings                  → General settings
/settings/team             → Team management
/settings/integrations     → Connected integrations
/settings/notifications    → Notification preferences

# Billing
/billing                   → Subscription & billing
/billing/invoices          → Invoice history

# Admin (super_admin only)
/admin                     → Admin dashboard
/admin/tenants             → Tenant management
/admin/system              → System health
```

### 6.2 Key Component Specifications

#### Dashboard (`DashboardPage.tsx`)
- **Metrics Row:** 4 KPI cards (Total Leads, Conversion Rate, CAC, ROI) with sparkline charts
- **Charts:** Leads by source (bar), Conversion funnel (funnel), Revenue over time (line), Campaign performance (table)
- **Activity Feed:** Recent lead activities, campaign events, optimization actions
- **Quick Actions:** Start onboarding, Create campaign, Generate content

#### Onboarding Wizard (`OnboardingWizard.tsx`)
- **Step 1 - Business Info:** Business name, type (dropdown), industry, description (textarea)
- **Step 2 - Audience:** Target audience description, age range, locations (multi-select), interests (tag input), pain points
- **Step 3 - Budget:** Monthly budget slider ($500-$50,000+), preferred channels (checkboxes)
- **Step 4 - Goals:** Primary goals (multi-select), secondary goals, current channels
- **Progress Bar:** Visual step indicator (1-4)
- **AI Generation:** On completion, shows "Generating your marketing strategy..." with animated progress

#### Content Editor (`ContentEditorPage.tsx`)
- **Type Selector:** Tabs for Blog, LinkedIn Post, Ad Copy
- **Editor:** Rich text editor (TipTap or similar)
- **AI Panel:** "Generate with AI" button → opens modal with tone/length options
- **SEO Panel:** Target keyword input, meta description, readability score
- **Version History:** Sidebar showing version list with diff view
- **Publishing Options:** Publish now, Schedule, Save as draft

#### Analytics Dashboard (`AnalyticsDashboardPage.tsx`)
- **Date Range Picker:** Presets (7d, 30d, 90d) + custom range
- **Metric Selector:** Toggleable metrics for charts
- **Lead Funnel:** Visual funnel with stage-by-stage conversion rates
- **Attribution Model:** Dropdown to switch between First-touch, Last-touch, Linear, Time-decay
- **Export:** CSV/PDF export for all data tables

#### A/B Test Panel (`ABTestPanel.tsx`)
- **Variant Display:** Side-by-side ad variants with performance metrics
- **Statistical Significance:** Confidence interval indicator (95% CI)
- **Winner Declaration:** Badge + auto-apply option
- **Recommendation Card:** AI-generated insight on which variant to scale

#### Lead Detail (`LeadDetailPage.tsx`)
- **Header:** Name, company, score badge, lifecycle stage, owner avatar
- **Timeline:** Chronological activity feed (emails, calls, notes, status changes)
- **Score Breakdown:** Radar chart showing demographic + behavioral + engagement scores
- **Action Buttons:** Send email, Log call, Add note, Change status, Assign owner
- **Related Content:** Emails sent, pages visited, forms submitted

---

## 7. Core Modules & Agent Workflows

### 7.1 Client Onboarding Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    ONBOARDING FLOW                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  User submits form → onboarding_service.create_response()    │
│         │                                                    │
│         ▼                                                    │
│  Celery Task: generate_icp_and_strategy                      │
│         │                                                    │
│         ├── data_collection.collect_market_data()           │
│         │   ├── Google Trends (SerpAPI)                      │
│         │   ├── Competitor analysis                          │
│         │   ├── SEO keyword research                        │
│         │   └── Industry news                                │
│         │                                                    │
│         ▼                                                    │
│  strategy_generator.generate_icp()  → AI (GPT-4o)           │
│         │                                                    │
│  strategy_generator.generate_strategy() → AI (GPT-4o)       │
│         ├── Funnel plan (JSON)                               │
│         ├── Channel allocations (JSON)                       │
│         └── KPIs and timeline (JSON)                        │
│         │                                                    │
│         ▼                                                    │
│  Store in DB → strategies, funnel_steps, channel_allocations│
│         │                                                    │
│         ▼                                                    │
│  Send notification → "Your strategy is ready!"               │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 7.2 Content Generation Flow

```
┌─────────────────────────────────────────────────────────────┐
│                 CONTENT GENERATION FLOW                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  POST /api/v1/content/generate                              │
│    Request: { type, strategy_id, keywords, tone, length }   │
│         │                                                  │
│         ▼                                                   │
│  Celery Task: content_generator.generate()                  │
│         │                                                  │
│         ├── Fetch strategy context                         │
│         │                                                   │
│         ▼                                                   │
│  AI Generation (GPT-4o / Claude):                          │
│    case "blog_post":                                        │
│      → SEO-optimized article with meta, headings,          │
│        target keyword density, internal link suggestions    │
│    case "linkedin_post":                                    │
│      → Engaging post with hook, body, CTA, hashtags        │
│    case "ad_copy":                                         │
│      → Multiple ad variations (5-10) with headlines,       │
│        descriptions, CTAs for A/B testing                   │
│    case "email_template":                                   │
│      → Subject line + body with personalization tokens      │
│         │                                                  │
│         ▼                                                   │
│  Store: contents table (status='draft')                     │
│         │                                                  │
│         ▼                                                   │
│  Generate content_versions record                           │
│         │                                                  │
│         ▼                                                   │
│  Return: content object with ID                            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 7.3 Optimization Agent (Runs Every 6 Hours)

```
┌─────────────────────────────────────────────────────────────┐
│                 OPTIMIZATION AGENT                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Celery Beat Schedule: every 6 hours                        │
│         │                                                  │
│         ▼                                                   │
│  Celery Task: optimizer.run_optimization(tenant_id)         │
│         │                                                  │
│         ├── Fetch all active campaigns                      │
│         │    SELECT * FROM campaigns WHERE status='active' │
│         │                                                   │
│         ├── For each campaign:                             │
│         │    Fetch performance metrics (last 7 days)       │
│         │    ├── impressions, clicks, cost                  │
│         │    ├── conversions, CTR, CPC, conversion_rate   │
│         │    └── Compare vs. previous period               │
│         │                                                   │
│         ├── AI Analysis (Claude):                           │
│         │    "Analyze campaign metrics and decide:         │
│         │     - Scale budget if ROAS > 3x                   │
│         │     - Reduce budget if ROAS < 1.5x               │
│         │     - Pause if ROAS < 1x for 3+ days             │
│         │     - Scale winning ads if CTR > 2x average      │
│         │     - Generate new ad variants if CTR < 1%       │
│         │    Output: JSON with recommendations"             │
│         │                                                   │
│         ├── For each recommendation:                        │
│         │    Create optimization_log record                │
│         │    If auto_apply=True:                           │
│         │      Apply via ad platform API                   │
│         │      Mark log status='applied'                   │
│         │    Else:                                         │
│         │      Mark log status='pending' (await approval)  │
│         │                                                   │
│         ├── Lead scoring recalculation:                     │
│         │    For leads with recent activities:             │
│         │      Re-score via lead_service.calculate_score() │
│         │                                                   │
│         └── Send digest notification                        │
│             "Optimization run complete:                     │
│              3 actions applied, 2 recommendations pending"  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 7.4 Email Sequence Automation

```
┌─────────────────────────────────────────────────────────────┐
│               EMAIL SEQUENCE AUTOMATION                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Trigger: New lead created OR enrolled in sequence           │
│         │                                                  │
│         ▼                                                   │
│  Celery Task: email_sequencer.process_sequence(lead_id, seq_id)
│         │                                                  │
│         ├── Get sequence steps (ordered by step_order)     │
│         │                                                   │
│         ├── Check if already enrolled                       │
│         │                                                   │
│         ├── Create email_sequence_enrollments record        │
│         │                                                   │
│         └── For each step in sequence:                     │
│              │                                              │
│              ├── Calculate send_date =                     │
│              │   enrolled_at + (delay_days for step)       │
│              │                                              │
│              ├── Schedule Celery task:                      │
│              │   email_sequencer.send_step.apply_async(    │
│              │     (enrollment_id, step),                  │
│              │     eta=send_date                          │
│              │   )                                         │
│              │                                              │
│              └── Update current_step in enrollment         │
│                                                             │
│  Task: email_sequencer.send_step(enrollment_id, step)       │
│         │                                                  │
│         ├── Fetch lead + email template                    │
│         ├── Personalize template (merge tags)              │
│         ├── Send via email provider (SendGrid/SES)         │
│         ├── Log email_event (sent)                         │
│         ├── Track open/click via webhook                   │
│         └── Update enrollment if sequence complete         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 7.5 Lead Scoring Model

```
┌─────────────────────────────────────────────────────────────┐
│                    LEAD SCORING MODEL                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Score = Demographic (30%) + Behavioral (40%) + Engagement (30%)
│                                                             │
│  DEMOGRAPHIC SCORE (0-100)                                   │
│    ├─ Company Size:                                         │
│    │   Enterprise (1000+) → 30 pts                          │
│    │   Mid-market (200-999) → 20 pts                       │
│    │   SMB (10-199) → 10 pts                               │
│    │   Startup (<10) → 5 pts                               │
│    ├─ Industry Match:                                       │
│    │   Target industry → 25 pts                             │
│    │   Adjacent industry → 15 pts                           │
│    │   Other → 5 pts                                       │
│    └─ Job Title:                                            │
│        C-level → 30 pts, VP → 20 pts,                      │
│        Director → 15 pts, Manager → 10 pts, IC → 5 pts    │
│                                                             │
│  BEHAVIORAL SCORE (0-100)                                    │
│    ├─ Page Views:                                           │
│    │   10+ → 25 pts, 5-9 → 15 pts, 1-4 → 5 pts           │
│    ├─ Content Downloads:                                    │
│    │   5+ → 25 pts, 2-4 → 15 pts, 1 → 5 pts              │
│    ├─ Email Engagement:                                     │
│    │   Opened + Clicked → 25 pts                          │
│    │   Opened only → 15 pts                               │
│    └─ Form Submissions:                                     │
│        Pricing page → 25 pts, Contact → 20 pts,            │
│        Other → 10 pts                                       │
│                                                             │
│  ENGAGEMENT SCORE (0-100)                                    │
│    ├─ Recency:                                              │
│    │   Within 24h → 35 pts, 2-7 days → 20 pts,             │
│    │   8-30 days → 10 pts, 30+ days → 0 pts               │
│    ├─ Frequency:                                            │
│    │   10+ visits → 35 pts, 5-9 → 20 pts,                 │
│    │   2-4 → 10 pts, 1 → 5 pts                            │
│    └─ Channel Diversity:                                    │
│        4+ channels → 30 pts, 2-3 → 20 pts,                │
│        1 channel → 10 pts                                  │
│                                                             │
│  GRADE ASSIGNMENT:                                          │
│    A: 80-100 (Hot) — Immediate sales follow-up             │
│    B: 60-79  (Warm) — Nurture sequence                    │
│    C: 40-59  (Cool) — Content marketing                   │
│    D: 0-39   (Cold) — Long-term nurture                   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 8. Third-Party Integrations

### 8.1 Google Ads API

- **OAuth 2.0** authentication per tenant
- **Endpoints used:**
  - `CampaignService` — List/create/update campaigns
  - `AdGroupService` — Manage ad groups
  - `AdGroupAdService` — Create/read ads
  - `CustomerService` — Get account info
  - `ReportService` — Download performance reports
- **Sync frequency:** Every 15 minutes for active campaigns
- **Metrics fetched:** Impressions, clicks, cost, conversions, CTR, CPC, ROAS

### 8.2 LinkedIn Ads API

- **OAuth 2.0** authentication per tenant
- **Endpoints used:**
  - `Campaigns` — List/create/update
  - `AdSets` — Manage ad sets
  - `Creatives` — Create ads
  - `Analytics` — Performance data
- **Sync frequency:** Every 15 minutes
- **Metrics fetched:** Impressions, clicks, spend, lead gen form submissions, engagement

### 8.3 OpenAI / Claude

- **Content generation:** Blog posts, LinkedIn posts, ad copy, email templates
- **Strategy generation:** ICP, funnel plan, channel allocation
- **Optimization analysis:** Campaign performance analysis
- **Output format:** Structured JSON for all AI outputs (validated via Pydantic)

### 8.4 SerpAPI (Google Trends & SEO)

- **Google Trends** data for keyword research
- **Search results** for competitor content analysis
- **Keyword rankings** tracking

### 8.5 Stripe

- **Subscriptions:** Create, update, cancel subscriptions
- **Invoices:** Auto-generated, PDF download
- **Webhooks:** `customer.subscription.created`, `customer.subscription.updated`, `invoice.payment_succeeded`, `invoice.payment_failed`
- **Checkout:** Hosted checkout page

### 8.6 Razorpay (India)

- **Subscriptions:** Recurring billing
- **Webhooks:** Subscription events, payment events
- **Dashboard:** Customer management

### 8.7 SendGrid / AWS SES

- **SendGrid:** Transactional + marketing emails
- **Webhook events:** Open, click, bounce, unsubscribe, spam report
- **Template management:** Dynamic templates with handlebars syntax

### 8.8 Google Search Console

- **Site search performance:** Queries, clicks, impressions, CTR
- **Page-level data:** Per-URL performance
- **Sync frequency:** Daily

---

## 9. Authentication & RBAC

### 9.1 JWT Authentication

```
Access Token: 15 minutes expiry, stored in memory
Refresh Token: 7 days expiry, httpOnly cookie

Token payload:
{
  "sub": "user_id",
  "tenant_id": "tenant_id",
  "email": "user@example.com",
  "role": "tenant_admin",
  "permissions": ["campaign:read", "campaign:write", ...],
  "exp": 1234567890,
  "iat": 1234567890
}
```

### 9.2 Permissions Matrix

| Permission | super_admin | tenant_admin | tenant_member | viewer |
|------------|-------------|--------------|---------------|--------|
| tenant:read | ✅ | ✅ | ✅ | ✅ |
| tenant:write | ✅ | ✅ | ❌ | ❌ |
| strategy:read | ✅ | ✅ | ✅ | ✅ |
| strategy:write | ✅ | ✅ | ✅ | ❌ |
| content:read | ✅ | ✅ | ✅ | ✅ |
| content:write | ✅ | ✅ | ✅ | ❌ |
| campaign:read | ✅ | ✅ | ✅ | ✅ |
| campaign:write | ✅ | ✅ | ✅ | ❌ |
| campaign:optimize | ✅ | ✅ | ❌ | ❌ |
| leads:read | ✅ | ✅ | ✅ | ✅ |
| leads:write | ✅ | ✅ | ✅ | ❌ |
| leads:delete | ✅ | ✅ | ❌ | ❌ |
| analytics:read | ✅ | ✅ | ✅ | ✅ |
| billing:read | ✅ | ✅ | ✅ | ❌ |
| billing:write | ✅ | ✅ | ❌ | ❌ |
| admin:tenants | ✅ | ❌ | ❌ | ❌ |
| admin:system | ✅ | ❌ | ❌ | ❌ |

---

## 10. Billing & Subscription

### 10.1 Plan Tiers

| Feature | Free Trial | Starter | Growth | Enterprise |
|---------|-----------|---------|--------|------------|
| Duration | 14 days | Monthly/Annual | Monthly/Annual | Custom |
| Price | Free | $99/mo | $249/mo | Custom |
| Campaigns | 2 | 5 | 20 | Unlimited |
| Leads | 100 | 1,000 | 10,000 | Unlimited |
| Emails/day | 50 | 200 | 1,000 | Unlimited |
| SEO | ❌ | ✅ | ✅ | ✅ |
| Content AI | ❌ | ✅ | ✅ | ✅ |
| Google Ads | ❌ | ❌ | ✅ | ✅ |
| LinkedIn Ads | ❌ | ❌ | ✅ | ✅ |
| Email Sequences | ❌ | ❌ | ✅ | ✅ |
| Optimization Agent | ❌ | ❌ | ✅ | ✅ |
| Custom Reports | ❌ | ❌ | ❌ | ✅ |
| API Access | ❌ | ❌ | ❌ | ✅ |
| SSO | ❌ | ❌ | ❌ | ✅ |
| SLA | ❌ | ❌ | 99.5% | 99.9% |

### 10.2 Billing Events

```
Subscription Created
  → Create Stripe/Razorpay subscription
  → Set tenant status = 'active'

Invoice Created (recurring)
  → Send email notification
  → Check payment status

Invoice Payment Succeeded
  → Update subscription period
  → Log audit event

Invoice Payment Failed
  → Send dunning email
  → Grace period: 7 days
  → After 7 days: subscription status = 'past_due'
  → After 30 days: subscription status = 'cancelled', restrict access

Subscription Cancelled
  → Set status = 'cancelled' at period end
  → After period ends: revoke access, keep data 30 days
  → After 30 days: delete tenant data (GDPR)
```

---

## 11. Multi-Tenant Architecture

### 11.1 Data Isolation Strategy

**Row-Level Security (RLS) via PostgreSQL:**

```sql
-- Enable RLS
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE content ENABLE ROW LEVEL SECURITY;
-- (all tenant-scoped tables)

-- RLS Policy
CREATE POLICY tenant_isolation ON leads
    USING (tenant_id = current_setting('app.current_tenant_id')::UUID);
```

**Application-Level Isolation:**

```python
# Every query must include tenant_id filter
# Enforced via SQLAlchemy query interceptor + FastAPI dependency

def get_tenant_db(tenant_id: UUID, db: Session):
    # All queries automatically scoped to tenant
    return db.query(Lead).filter(Lead.tenant_id == tenant_id)
```

### 11.2 Request Flow with Tenant Context

```
Request → JWT Decode → Extract tenant_id →
TenantMiddleware sets current_setting('app.current_tenant_id') →
FastAPI dependency injects tenant-scoped db session →
All ORM queries automatically filtered by tenant_id
```

---

## 12. File-by-File Breakdown

### Backend Key Files

| File | Purpose |
|------|---------|
| `backend/app/main.py` | FastAPI app factory, CORS, routers, lifespan |
| `backend/app/config.py` | Pydantic settings from env vars |
| `backend/app/database.py` | SQLAlchemy engine, sessionmaker, Base |
| `backend/app/dependencies.py` | `get_db()`, `get_current_user()`, `get_tenant()` |
| `backend/app/models/*.py` | One file per table, SQLAlchemy ORM models |
| `backend/app/schemas/*.py` | Pydantic models for request/response validation |
| `backend/app/routers/*.py` | FastAPI APIRouter per module |
| `backend/app/services/*.py` | Business logic, orchestrates models + integrations |
| `backend/app/agents/*.py` | Celery tasks (async AI agents) |
| `backend/app/integrations/*.py` | Third-party API wrapper classes |
| `backend/celery_worker.py` | Celery app + task discovery |
| `backend/alembic/env.py` | Alembic migration config |

### Frontend Key Files

| File | Purpose |
|------|---------|
| `frontend/src/App.tsx` | Root component, providers |
| `frontend/src/main.tsx` | Vite entry point |
| `frontend/src/api/client.ts` | Axios instance, interceptors (auth, error, tenant) |
| `frontend/src/router/AppRouter.tsx` | Route definitions with lazy loading |
| `frontend/src/context/AuthContext.tsx` | Auth state + login/logout methods |
| `frontend/src/context/TenantContext.tsx` | Current tenant state |
| `frontend/src/store/*.ts` | Zustand stores per domain |
| `frontend/src/pages/*/index.ts` | Page components (lazy loaded) |
| `frontend/src/components/common/*` | Reusable UI primitives |
| `frontend/src/components/layout/*` | Layout components (Sidebar, Header) |
| `frontend/tailwind.config.js` | Tailwind + shadcn/ui theme config |

---

## 13. Environment Variables

### Backend

```env
# App
ENVIRONMENT=development
DEBUG=true
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7

# Database
DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/marketing_ai
DATABASE_POOL_SIZE=20
DATABASE_MAX_OVERFLOW=40

# Redis
REDIS_URL=redis://localhost:6379/0
CELERY_BROKER_URL=redis://localhost:6379/1

# AI
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
SERPAPI_KEY=...

# Integrations
GOOGLE_ADS_CLIENT_ID=...
GOOGLE_ADS_CLIENT_SECRET=...
LINKEDIN_CLIENT_ID=...
LINKEDIN_CLIENT_SECRET=...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
RAZORPAY_KEY_ID=...
RAZORPAY_KEY_SECRET=...
SENDGRID_API_KEY=SG....
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
S3_BUCKET=marketing-ai-assets

# Google Search Console
GSC_CLIENT_ID=...
GSC_CLIENT_SECRET=...

# Misc
FRONTEND_URL=http://localhost:3000
SENTRY_DSN=https://...@sentry.io/...
LOG_LEVEL=INFO
```

### Frontend

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000/ws/v1
VITE_STRIPE_PUBLIC_KEY=pk_live_...
VITE_GOOGLE_ADS_CLIENT_ID=...
VITE_LINKEDIN_CLIENT_ID=...
VITE_SENTRY_DSN=https://...@sentry.io/...
```

---

## 14. Deployment

### 14.1 Docker Compose (Development)

```yaml
# docker-compose.yml (root)
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: marketing_ai
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7
    ports:
      - "6379:6379"

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    env_file: .env
    depends_on:
      - postgres
      - redis
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

  celery:
    build: ./backend
    env_file: .env
    depends_on:
      - postgres
      - redis
    command: celery -A celery_worker worker --loglevel=info -Q default,emails,optimization

  celery-beat:
    build: ./backend
    env_file: .env
    depends_on:
      - redis
    command: celery -A celery_worker beat --loglevel=info

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend

volumes:
  pgdata:
```

### 14.2 Production Deployment (AWS ECS / Terraform)

```
┌─────────────────────────────────────────────┐
│               CloudFront CDN                 │
│         (Static assets + API proxy)          │
└───────────────┬─────────────────────────────┘
                │
┌───────────────▼─────────────────────────────┐
│            ALB (Load Balancer)               │
│         HTTPS, WAF, Rate Limiting           │
└───────┬─────────────┬─────────────┬─────────┘
        │             │             │
┌───────▼──┐  ┌──────▼──┐  ┌────▼──────┐
│ ECS Task  │  │ ECS Task │  │ ECS Task  │
│ Frontend  │  │ Backend  │  │ Celery    │
│ (NGINX)   │  │ (FastAPI)│  │ Worker    │
└───────────┘  └──────┬───┘  └───────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
   ┌────▼────┐  ┌─────▼────┐  ┌───▼────┐
   │ RDS     │  │ Elasti   │  │ S3     │
   │ Postgres│  │ Cache    │  │ Assets │
   │ (Multi- │  │ Redis    │  │        │
   │ AZ)     │  │ Cluster  │  │        │
   └─────────┘  └──────────┘  └────────┘
```

### 14.3 Environment-Specific Configs

| Environment | Use Case |
|-------------|----------|
| `development` | Local dev, hot reload, verbose logging |
| `staging` | Pre-production testing, real integrations |
| `production` | Live platform, all optimizations enabled |

---

## Appendix A: AI Prompt Templates

### ICP Generation Prompt

```
You are a marketing strategist AI. Based on the following business information, generate a detailed Ideal Customer Profile (ICP).

Business: {business_description}
Industry: {industry}
Target Audience: {target_audience_description}
Audience Age: {audience_age_range}
Audience Locations: {audience_locations}
Audience Interests: {audience_interests}
Pain Points: {pain_points}
Competitors: {competitors}

Output a JSON object with:
- demographic_profile: {age_range, income_range, job_titles[], industries[], company_sizes[], locations[]}
- psychographic_profile: {values[], interests[], lifestyle[], personality_traits[]}
- behavioral_patterns: {preferred_channels[], content_types[], purchase_behaviors[], decision_making_process}
- pain_points: array of top 5 pain points with severity scores
- goals: array of top 5 goals
- objections: array of common objections
- buying_triggers: array of triggers that cause purchase decisions
- media_consumption: {social_platforms[], blogs[], newsletters[], podcasts[]}
```

### Strategy Generation Prompt

```
You are a senior marketing strategist AI. Generate a comprehensive marketing strategy based on the following ICP and business context.

ICP: {icp_json}
Monthly Budget: ${budget}
Primary Goals: {primary_goals}
Secondary Goals: {secondary_goals}
Preferred Channels: {preferred_channels}
Current Channels: {current_channels}
Market Data: {market_data_json}

Output a JSON object with:
- strategy_summary: "2-3 sentence executive summary"
- funnel_plan: [
  {
    stage: "awareness|consideration|conversion|retention",
    name: "Stage name",
    description: "...",
    target_actions: [...],
    recommended_channels: [...],
    kpis: {metric: target_value}
  }
]
- channel_allocations: [
  {
    channel: "channel_name",
    budget_percentage: number,
    expected_outcomes: {...},
    priority: 1-5,
    notes: "..."
  }
]
- timeline_weeks: number
- recommended_tools: [{name, purpose, estimated_cost}]
- kpis: {overall_roas_target, cpl_target, cac_target}
```

---

*End of SPEC.md*
