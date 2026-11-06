from django.contrib import admin
from .models import Exam, Question, Choice


@admin.register(Exam)
class ExamAdmin(admin.ModelAdmin):

    list_display = (
        "title",
        "subject",
        "grade",
        "year",
        "duration_minutes",
        "is_premium",
        "is_active",
    )

    list_filter = (
        "grade",
        "subject",
        "year",
        "is_premium",
        "is_active",
    )

    search_fields = ("title", "subject__name")

    ordering = ("-year", "grade")


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):

    list_display = ("exam", "order", "created_at")

    list_filter = ("exam",)

    search_fields = ("text", "exam__title")

    ordering = ("exam", "order")


@admin.register(Choice)
class ChoiceAdmin(admin.ModelAdmin):

    list_display = ("question", "text", "is_correct")

    list_filter = ("is_correct",)

    search_fields = ("text", "question__text")