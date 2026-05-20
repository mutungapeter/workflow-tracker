from ninja import NinjaAPI
from apps.applications.api.router import router as applications_router

api = NinjaAPI(
    title="Workflow Tracker API",
    version="1.0.0",
    description="Application workflow tracker for TrendPro Systems",
)

api.add_router("/applications", applications_router)