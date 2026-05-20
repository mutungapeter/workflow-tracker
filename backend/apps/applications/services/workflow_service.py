from django.utils import timezone
from apps.applications.models import Application
from apps.applications.constants import (
    ApplicationStatus,
    ALLOWED_TRANSITIONS,
    COMMENT_REQUIRED_STATUSES,
)
from apps.applications.exceptions import (
    InvalidTransition,
    CommentRequired,
)


class WorkflowService:

    @staticmethod
    def _assert_transition_allowed(application: Application, target_status: str) -> None:
        """Raise InvalidTransition if the move is not permitted."""
        current = application.status
        allowed = ALLOWED_TRANSITIONS.get(current, set())
        if target_status not in allowed:
            messages = {
                (ApplicationStatus.SUBMITTED, ApplicationStatus.SUBMITTED):
                    "This application has already been submitted.",
                (ApplicationStatus.UNDER_REVIEW, ApplicationStatus.SUBMITTED):
                    "This application is already under review and cannot be re-submitted.",
                (ApplicationStatus.APPROVED, ApplicationStatus.SUBMITTED):
                    "This application has been approved and cannot be re-submitted.",
                (ApplicationStatus.REJECTED, ApplicationStatus.SUBMITTED):
                    "This application has been rejected and cannot be re-submitted.",
                (ApplicationStatus.DRAFT, ApplicationStatus.UNDER_REVIEW):
                    "Only submitted applications can be moved to Under Review.",
                (ApplicationStatus.APPROVED, ApplicationStatus.UNDER_REVIEW):
                    "This application is already approved.",
                (ApplicationStatus.REJECTED, ApplicationStatus.UNDER_REVIEW):
                    "This application is already rejected.",
                (ApplicationStatus.DRAFT, ApplicationStatus.APPROVED):
                    "Only applications under review can be approved.",
                (ApplicationStatus.SUBMITTED, ApplicationStatus.APPROVED):
                    "Only applications under review can be approved.",
                (ApplicationStatus.DRAFT, ApplicationStatus.REJECTED):
                    "Only applications under review can be rejected.",
                (ApplicationStatus.SUBMITTED, ApplicationStatus.REJECTED):
                    "Only applications under review can be rejected.",
                (ApplicationStatus.APPROVED, ApplicationStatus.REJECTED):
                    "This application has already been approved.",
                (ApplicationStatus.REJECTED, ApplicationStatus.APPROVED):
                    "This application has already been rejected.",
            }
            message = messages.get(
                (current, target_status),
                f"Cannot move an application from '{current}' to '{target_status}'."
            )
            raise InvalidTransition(message)

    @staticmethod
    def _assert_comment_if_required(status: str, comment: str) -> None:
        """Raise CommentRequired if comment is missing for statuses that need one."""
        if status in COMMENT_REQUIRED_STATUSES and not comment.strip():
            raise CommentRequired(
                f"A comment is required when setting status to '{status}'. "
                f"Please explain what information is needed or why the application was rejected."
            )

    def submit(self, application: Application) -> Application:
        """Transition: Draft → Submitted."""
        self._assert_transition_allowed(application, ApplicationStatus.SUBMITTED)
        application.status = ApplicationStatus.SUBMITTED
        application.submitted_at = timezone.now()
        application.save(update_fields=["status", "submitted_at", "updated_at"])
        return application

    def start_review(self, application: Application) -> Application:
        """Transition: Submitted → Under Review."""
        self._assert_transition_allowed(application, ApplicationStatus.UNDER_REVIEW)
        application.status = ApplicationStatus.UNDER_REVIEW
        application.save(update_fields=["status", "updated_at"])
        return application

    def record_decision(
        self, application: Application, decision: str, comment: str = ""
    ) -> Application:
        """Transition: Under Review → Approved / Rejected / Need More Information."""
        self._assert_transition_allowed(application, decision)
        self._assert_comment_if_required(decision, comment)
        application.status = decision
        application.reviewer_comment = comment
        application.reviewed_at = timezone.now()
        application.save(
            update_fields=["status", "reviewer_comment", "reviewed_at", "updated_at"]
        )
        return application