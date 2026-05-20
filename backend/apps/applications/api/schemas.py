from typing import Optional
from datetime import datetime
from ninja import Schema
from enum import Enum
from apps.applications.constants import ApplicationType, ApplicationStatus


# Only the 3 valid reviewer decisions
class ReviewerDecision(str, Enum):
    APPROVED = "Approved"
    REJECTED = "Rejected"
    NEED_MORE_INFORMATION = "Need More Information"



class ApplicationCreateSchema(Schema):
    applicant_name: str
    applicant_email: str
    company_name: str
    application_type: ApplicationType
    description: str


class ApplicationUpdateSchema(Schema):
    applicant_name: Optional[str] = None
    applicant_email: Optional[str] = None
    company_name: Optional[str] = None
    application_type: Optional[ApplicationType] = None
    description: Optional[str] = None


class ReviewerDecisionSchema(Schema):
    decision: ReviewerDecision      
    comment: Optional[str] = ""



class ApplicationListSchema(Schema):
    id: int
    tracking_number: str
    applicant_name: str
    applicant_email: str
    company_name: str
    application_type: str
    description: str
    status: str
    created_at: datetime


class ApplicationDetailSchema(Schema):
    id: int
    tracking_number: str
    applicant_name: str
    applicant_email: str
    company_name: str
    application_type: str
    description: str
    status: str
    reviewer_comment: str
    created_at: datetime
    updated_at: datetime
    submitted_at: Optional[datetime] = None
    reviewed_at: Optional[datetime] = None