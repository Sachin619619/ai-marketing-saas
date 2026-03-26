# Strategy generator agent
from celery import Task
from app.celery_worker import celery_app


@celery_app.task(bind=True, name="app.agents.strategy_generator.generate_icp")
def generate_icp(self: Task, tenant_id: str, onboarding_data: dict):
    """Generate Ideal Customer Profile using AI."""
    pass


@celery_app.task(bind=True, name="app.agents.strategy_generator.generate_strategy")
def generate_strategy(self: Task, tenant_id: str):
    """Generate complete marketing strategy using AI."""
    pass


@celery_app.task(bind=True, name="app.agents.strategy_generator.regenerate_strategy")
def regenerate_strategy(self: Task, strategy_id: str):
    """Regenerate an existing strategy."""
    pass
