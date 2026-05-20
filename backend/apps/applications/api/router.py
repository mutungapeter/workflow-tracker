from typing import List
from ninja import Router,Schema
from ninja.errors import HttpError
from django.http import HttpRequest
from apps.applications.api.schemas import (
    ApplicationCreateSchema,
    ApplicationUpdateSchema,
    ApplicationDetailSchema,
    ApplicationListSchema,
    ReviewerDecisionSchema,
)
from apps.applications.services.application_service import ApplicationService
from apps.applications.selectors import filter_applications, get_all_applications, get_application_by_id
from apps.applications.exceptions import (
    ApplicationNotFound,
    InvalidTransition,
    ApplicationNotEditable,
    CommentRequired,
)

router = Router(tags=["Applications"])
_service = ApplicationService()


def _get_service() -> ApplicationService:
    """Returns the application service instance."""
    return _service



class PaginatedApplications(Schema):
    count: int
    results: List[ApplicationListSchema]

@router.get("/", response=PaginatedApplications, summary="List all applications")
def list_applications(
    request: HttpRequest,
    status: str = None,
    application_type: str = None,
    page: int = 1,
    page_size: int = 10,
):
    qs = filter_applications(status=status, application_type=application_type)
    total = qs.count()
    offset = (page - 1) * page_size
    return {
        "count": total,
        "results": list(qs[offset:offset + page_size]),
    }


@router.post("/", response={201: ApplicationDetailSchema}, summary="Create a draft application")
def create_application(request: HttpRequest, payload: ApplicationCreateSchema):
    application = _get_service().create_draft(**payload.dict())
    return 201, application


@router.get("/{application_id}/", response=ApplicationDetailSchema, summary="Get application details")
def get_application(request: HttpRequest, application_id: int):
    try:
        return get_application_by_id(application_id)
    except ApplicationNotFound as e:
        raise HttpError(404, str(e))


@router.patch("/{application_id}/", response=ApplicationDetailSchema, summary="Update a draft application")
def update_application(request: HttpRequest, application_id: int, payload: ApplicationUpdateSchema):
    try:
        return _get_service().update_draft(application_id, **payload.dict())
    except ApplicationNotFound as e:
        raise HttpError(404, str(e))
    except ApplicationNotEditable as e:
        raise HttpError(400, str(e))


@router.post("/{application_id}/submit/", response=ApplicationDetailSchema, summary="Submit an application")
def submit_application(request: HttpRequest, application_id: int):
    try:
        return _get_service().submit_application(application_id)
    except ApplicationNotFound as e:
        raise HttpError(404, str(e))
    except InvalidTransition as e:
        raise HttpError(400, str(e))


@router.post("/{application_id}/start-review/", response=ApplicationDetailSchema, summary="Start reviewing an application")
def start_review(request: HttpRequest, application_id: int):
    try:
        return _get_service().start_review(application_id)
    except ApplicationNotFound as e:
        raise HttpError(404, str(e))
    except InvalidTransition as e:
        raise HttpError(400, str(e))


@router.post("/{application_id}/decision/", response=ApplicationDetailSchema, summary="Record reviewer decision")
def record_decision(request: HttpRequest, application_id: int, payload: ReviewerDecisionSchema):
    try:
        return _get_service().record_decision(
            application_id,
            decision=payload.decision.value,  
            comment=payload.comment or "",
        )
    except ApplicationNotFound as e:
        raise HttpError(404, str(e))
    except (InvalidTransition, CommentRequired) as e:
        raise HttpError(400, str(e))