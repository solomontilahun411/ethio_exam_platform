from django.contrib import admin
from .models import Attempt, AttemptAnswer


@admin.register(Attempt)
class AttemptAdmin(admin.ModelAdmin):

    list_display = (
        "student",
        "exam",
        "score",
        "status",
        "started_at",
        "submitted_at",
    )

    list_filter = ("status", "exam")

    search_fields = (
        "student__username",
        "exam__title",
    )

    ordering = ("-started_at",)


@admin.register(AttemptAnswer)
class AttemptAnswerAdmin(admin.ModelAdmin):

    list_display = (
        "attempt",
        "question",
        "selected_choice",
        "selected_at",
    )

    search_fields = (
        "attempt__student__username",
        "question__text",
    )