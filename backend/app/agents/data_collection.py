# Data collection agent
from celery import Task
from app.celery_worker import celery_app


@celery_app.task(bind=True, name="app.agents.data_collection.collect_market_data")
def collect_market_data(self: Task, tenant_id: str, industry: str):
    """Collect market data from Google Trends, competitor analysis, etc."""
    pass


@celery_app.task(bind=True, name="app.agents.data_collection.sync_ad_accounts")
def sync_ad_accounts(self: Task):
    """Sync ad account data from Google Ads and LinkedIn Ads."""
    pass


@celery_app.task(bind=True, name="app.agents.data_collection.fetch_google_trends")
def fetch_google_trends(self: Task, keywords: list):
    """Fetch Google Trends data for given keywords."""
    pass
