from django.db import models
from django.conf import settings
from apps.exams.models import Exam
from apps.exams.models import Question, Choice



class Attempt(models.Model):

    class Status(models.TextChoices):
        IN_PROGRESS = "in_progress", "In Progress"
        SUBMITTED = "submitted", "Submitted"
        EXPIRED = "expired", "Expired"

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="attempts"
    )

    exam = models.ForeignKey(
        Exam,
        on_delete=models.CASCADE,
        related_name="attempts"
    )

    started_at = models.DateTimeField(auto_now_add=True)

    submitted_at = models.DateTimeField(
        null=True,
        blank=True
    )

    score = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        default=0
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.IN_PROGRESS
    )

    def __str__(self):
        return f"{self.student.username} - {self.exam.title}"



class AttemptAnswer(models.Model):

    attempt = models.ForeignKey(
        Attempt,
        on_delete=models.CASCADE,
        related_name="answers"
    )

    question = models.ForeignKey(
        Question,
        on_delete=models.PROTECT,
        related_name="student_answers"
    )

    selected_choice = models.ForeignKey(
        Choice,
        on_delete=models.PROTECT,
        related_name="selected_answers"
    )

    selected_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["attempt", "question"],
                name="unique_answer_per_question_attempt"
            )
        ]

    def __str__(self):
        return f"{self.attempt.student.username} - {self.question}"


    