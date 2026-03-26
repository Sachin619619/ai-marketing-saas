from celery import Celery

from app.config import settings

celery_app = Celery(
    "marketmind",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.REDIS_URL,
    include=[
        "app.agents.data_collection",
        "app.agents.strategy_generator",
        "app.agents.content_generator",
        "app.agents.optimizer",
        "app.agents.email_sequencer",
    ],
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=3600,  # 1 hour
    task_soft_time_limit=3300,  # 55 minutes
    worker_prefetch_multiplier=1,
    worker_concurrency=4,
)

# Beat schedule for periodic tasks
celery_app.conf.beat_schedule = {
    "run-optimization-every-6-hours": {
        "task": "app.agents.optimizer.run_optimization",
        "schedule": 21600.0,  # 6 hours in seconds
        "options": {"queue": "optimization"},
    },
    "sync-ad-accounts-every-15-minutes": {
        "task": "app.agents.data_collection.sync_ad_accounts",
        "schedule": 900.0,  # 15 minutes
        "options": {"queue": "default"},
    },
    "process-email-sequences-every-5-minutes": {
        "task": "app.agents.email_sequencer.process_pending",
        "schedule": 300.0,  # 5 minutes
        "options": {"queue": "emails"},
    },
}
