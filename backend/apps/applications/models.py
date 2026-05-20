import uuid
from django.db import models
from apps.applications.constants import ApplicationStatus, ApplicationType


def generate_tracking_number():
    """Generate a unique  tracking number."""
    return f"APP-{uuid.uuid4().hex[:8].upper()}"


class Application(models.Model):
    tracking_number = models.CharField(
        max_length=20,
        unique=True,
        default=generate_tracking_number,
        editable=False,
    )
    applicant_name = models.CharField(max_length=255)
    applicant_email = models.EmailField()
    company_name = models.CharField(max_length=255)
    application_type = models.CharField(
        max_length=50,
        choices=ApplicationType.choices,
    )
    description = models.TextField()
    status = models.CharField(
        max_length=30,
        choices=ApplicationStatus.choices,
        default=ApplicationStatus.DRAFT,
    )
    reviewer_comment = models.TextField(blank=True, default="")

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    submitted_at = models.DateTimeField(null=True, blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        app_label = "applications"
        ordering = ["-created_at"]
        verbose_name = "Application"
        verbose_name_plural = "Applications"

    def __str__(self):
        return f"{self.tracking_number} — {self.applicant_name} ({self.status})"