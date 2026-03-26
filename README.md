# MarketMind AI — Automated Marketing SaaS Platform

> AI-powered SaaS marketing automation platform. SEO, ads, content, email, analytics — all automated.

## Features

- 🤖 AI Strategy Generation (ICP, marketing plans, funnel)
- 📝 Auto Content Creation (blog posts, LinkedIn, ad copy)
- 📊 Analytics Dashboard (leads, CAC, ROI)
- 🔄 Optimization Agent (auto-pause/scale campaigns)
- 📧 Email Automation (cold outreach, sequences)
- 🔍 Lead Scoring (AI-powered CRM)

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + TypeScript + Next.js 14 |
| Backend | FastAPI + Python 3.11 |
| Database | PostgreSQL + SQLAlchemy 2.0 |
| Queue | Celery + Redis |
| AI | OpenAI GPT-4 + Anthropic Claude |
| Billing | Stripe + Razorpay |
| Deploy | Vercel (frontend) + Railway/Render (backend) |

## Quick Start

```bash
# Backend
cd backend
cp .env.example .env
docker-compose up -d
uvicorn app.main:app --reload

# Frontend
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## Project Structure

```
ai-marketing-saas/
├── SPEC.md          # Full specification
├── README.md
├── backend/         # FastAPI backend
└── frontend/        # Next.js frontend
```

## License

MIT
