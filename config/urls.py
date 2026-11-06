from django.contrib import admin
from django.urls import path, include


urlpatterns = [
    path("admin/", admin.site.urls),

    path("api/subjects/", include("apps.subjects.urls")),

    path("api/exams/", include("apps.exams.urls")),
]