from typing import Optional
from django.db.models import QuerySet
from apps.applications.models import Application
from apps.applications.exceptions import ApplicationNotFound


def get_all_applications() -> QuerySet[Application]:
    """Return all applications ordered by creation date."""
    return Application.objects.all()


def get_application_by_id(application_id: int) -> Application:
    """Fetch a single application by primary key."""
    try:
        return Application.objects.get(pk=application_id)
    except Application.DoesNotExist:
        raise ApplicationNotFound(f"Application with id {application_id} not found.")


def get_application_by_tracking_number(tracking_number: str) -> Application:
    """Fetch a single application by tracking number."""
    try:
        return Application.objects.get(tracking_number=tracking_number)
    except Application.DoesNotExist:
        raise ApplicationNotFound(
            f"Application with tracking number {tracking_number} not found."
        )


def filter_applications(
    status: Optional[str] = None,
    application_type: Optional[str] = None,
) -> QuerySet[Application]:
    """Filter applications by optional status and/or type."""
    qs = Application.objects.all()
    if status:
        qs = qs.filter(status=status)
    if application_type:
        qs = qs.filter(application_type=application_type)
    return qs