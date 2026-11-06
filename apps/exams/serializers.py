from rest_framework import serializers
from .models import Exam, Question, Choice
from apps.subjects.serializers import SubjectSerializer


class ChoiceSerializer(serializers.ModelSerializer):

    class Meta:
        model = Choice
        fields = ("id", "text")


class QuestionSerializer(serializers.ModelSerializer):

    choices = ChoiceSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = (
            "id",
            "text",
            "image",
            "order",
            "choices",
        )


class ExamSerializer(serializers.ModelSerializer):

    subject = SubjectSerializer(read_only=True)

    questions = QuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Exam
        fields = (
            "id",
            "title",
            "subject",
            "grade",
            "year",
            "duration_minutes",
            "is_premium",
            "questions",
        )