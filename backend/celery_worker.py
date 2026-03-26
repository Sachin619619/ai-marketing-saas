"""
Celery Worker Configuration
"""
import os
from celery import Celery
from celery.schedules import crontab

# Set the default Django settings module
os.environ.setdefault("PYTHONPATH", os.path.dirname(os.path.abspath(__file__)))

celery_app = Celery(
    "marketmind",
    broker=os.getenv("CELERY_BROKER_URL", "redis://localhost:6379/1"),
    backend=os.getenv("CELERY_RESULT_BACKEND", "redis://localhost:6379/1"),
    include=[
        "app.agents.strategy_generator",
        "app.agents.content_generator",
        "app.agents.optimizer",
        "app.agents.email_sequencer",
        "app.agents.data_collection",
    ],
)

# Celery configuration
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=30 * 60,  # 30 minutes
    task_soft_time_limit=25 * 60,  # 25 minutes
    worker_prefetch_multiplier=1,
    worker_max_tasks_per_child=100,
)

# Celery Beat Schedule - periodic tasks
celery_app.conf.beat_schedule = {
    # Optimization runs every 6 hours
    "optimization-cycle": {
        "task": "app.agents.optimizer.run_optimization",
        "schedule": 6 * 60 * 60,  # 6 hours in seconds
        "kwargs": {},
    },
    # Sync ad performance every 15 minutes
    "sync-ad-performance": {
        "task": "app.agents.optimizer.sync_ad_performance",
        "schedule": 15 * 60,  # 15 minutes in seconds
        "kwargs": {},
    },
    # Process email sequences every 5 minutes
    "process-email-sequences": {
        "task": "app.agents.email_sequencer.process_pending_enrollments",
        "schedule": 5 * 60,  # 5 minutes in seconds
        "kwargs": {},
    },
    # Rescore cold leads daily at midnight
    "rescore-cold-leads": {
        "task": "app.agents.optimizer.rescore_cold_leads",
        "schedule": crontab(hour=0, minute=0),
        "kwargs": {},
    },
    # Generate content daily at 2 AM
    "generate-content": {
        "task": "app.agents.content_generator.process_content_queue",
        "schedule": crontab(hour=2, minute=0),
        "kwargs": {},
    },
}


@celery_app.task(bind=True)
def test_task(self):
    """Test task to verify Celery is working."""
    return {"status": "ok", "task_id": self.request.id}
