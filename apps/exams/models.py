from django.db import models
from apps.subjects.models import Subject


class Exam(models.Model):

    class Grade(models.IntegerChoices):
        GRADE_6 = 6, "Grade 6"
        GRADE_8 = 8, "Grade 8"
        GRADE_12 = 12, "Grade 12"

    title = models.CharField(max_length=200)

    subject = models.ForeignKey(
        Subject,
        on_delete=models.CASCADE,
        related_name="exams"
    )

    grade = models.PositiveSmallIntegerField(
        choices=Grade.choices
    )

    year = models.PositiveSmallIntegerField()

    duration_minutes = models.PositiveSmallIntegerField(
        default=60
    )

    is_premium = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - Grade {self.grade}"
    

class Question(models.Model):

     exam = models.ForeignKey(
        Exam,
        on_delete=models.CASCADE,
        related_name="questions"
    )

     text = models.TextField()
     image = models.ImageField(
        upload_to="questions/",
        blank=True,
        null=True
    )

     explanation = models.TextField(blank=True)
     order = models.PositiveSmallIntegerField(default=1)
     created_at = models.DateTimeField(auto_now_add=True)

     def __str__(self):
        return f"{self.exam.title} - Question {self.order}"



class Choice(models.Model):

    question = models.ForeignKey(
        Question,
        on_delete=models.CASCADE,
        related_name="choices"
    )

    text = models.CharField(max_length=500)
    is_correct = models.BooleanField(default=False)

    def __str__(self):
        return self.text