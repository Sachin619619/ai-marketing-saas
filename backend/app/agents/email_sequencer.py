# Email sequencer agent
from celery import Task
from app.celery_worker import celery_app


@celery_app.task(bind=True, name="app.agents.email_sequencer.process_sequence")
def process_sequence(self: Task, lead_id: str, sequence_id: str):
    """Process email sequence for a lead."""
    pass


@celery_app.task(bind=True, name="app.agents.email_sequencer.send_step")
def send_step(self: Task, enrollment_id: str, step: dict):
    """Send a single email step in a sequence."""
    pass


@celery_app.task(bind=True, name="app.agents.email_sequencer.process_pending")
def process_pending(self: Task):
    """Process all pending email sequence enrollments."""
    pass
