
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):

    class Role(models.TextChoices):
        STUDENT = "student", "Student"
        TEACHER = "teacher", "Teacher"
        ADMIN = "admin", "Admin"

    class Grade(models.IntegerChoices):
        GRADE_6 = 6, "Grade 6"
        GRADE_8 = 8, "Grade 8"
        GRADE_12 = 12, "Grade 12"

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.STUDENT
    )

    phone = models.CharField(
        max_length=20,
        blank=True
    )

    grade = models.PositiveSmallIntegerField(
        choices=Grade.choices,
        null=True,
        blank=True
    )

    def __str__(self):
        return f"{self.username} ({self.role})"
