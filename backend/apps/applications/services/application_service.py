"""
Application Service: handles create and update operations.
Delegates all workflow transitions to WorkflowService.
"""
from apps.applications.models import Application
from apps.applications.constants import EDITABLE_STATUSES
from apps.applications.exceptions import ApplicationNotEditable
from apps.applications.selectors import get_application_by_id
from apps.applications.services.workflow_service import WorkflowService


class ApplicationService:

    def __init__(self, workflow_service: WorkflowService = None):
        # Dependency injection — default to WorkflowService if not provided
        self.workflow_service = workflow_service or WorkflowService()

    @staticmethod
    def _assert_editable(application: Application) -> None:
        """Raise ApplicationNotEditable if application cannot be edited."""
        if application.status not in EDITABLE_STATUSES:
            raise ApplicationNotEditable(
                f"Application in status '{application.status}' cannot be edited."
            )

    def create_draft(
        self,
        applicant_name: str,
        applicant_email: str,
        company_name: str,
        application_type: str,
        description: str,
    ) -> Application:
        """Create a new application in Draft status."""
        application = Application.objects.create(
            applicant_name=applicant_name,
            applicant_email=applicant_email,
            company_name=company_name,
            application_type=application_type,
            description=description,
        )
        return application

    def update_draft(self, application_id: int, **fields) -> Application:
        """Update an editable application's fields."""
        application = get_application_by_id(application_id)
        self._assert_editable(application)

        allowed_fields = {
            "applicant_name",
            "applicant_email",
            "company_name",
            "application_type",
            "description",
        }
        for field, value in fields.items():
            if field in allowed_fields and value is not None:
                setattr(application, field, value)

        application.save()
        return application

    def submit_application(self, application_id: int) -> Application:
        """Submit a draft application."""
        application = get_application_by_id(application_id)
        return self.workflow_service.submit(application)

    def start_review(self, application_id: int) -> Application:
        """Move a submitted application to Under Review."""
        application = get_application_by_id(application_id)
        return self.workflow_service.start_review(application)

    def record_decision(
        self, application_id: int, decision: str, comment: str = ""
    ) -> Application:
        """Record a reviewer decision on an application under review."""
        application = get_application_by_id(application_id)
        return self.workflow_service.record_decision(application, decision, comment)