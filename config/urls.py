from django.contrib import admin
from django.urls import path, include


urlpatterns = [
    path("admin/", admin.site.urls),

    path("api/auth/", include("apps.accounts.urls")),

    path("api/subjects/", include("apps.subjects.urls")),

    path("api/exams/", include("apps.exams.urls")),

    path("api/attempts/", include("apps.attempts.urls")),
]