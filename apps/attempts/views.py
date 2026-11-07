
from datetime import timedelta
from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.exams.models import Exam, Question, Choice
from .models import Attempt, AttemptAnswer
from .serializers import (
    AttemptSerializer,
    AttemptAnswerSerializer,
)

class StartAttemptView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, exam_id):

        exam = get_object_or_404(
            Exam,
            id=exam_id,
            is_active=True
        )

        attempt = Attempt.objects.create(
            student=request.user,
            exam=exam
        )

        serializer = AttemptSerializer(attempt)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )


class SubmitAttemptView(APIView):

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, attempt_id):

        attempt = get_object_or_404(
            Attempt,
            id=attempt_id,
            student=request.user
        )

        if attempt.status != Attempt.Status.IN_PROGRESS:
            return Response(
                {"error": "This attempt has already been submitted."},
                status=status.HTTP_400_BAD_REQUEST
            )

        deadline = (
            attempt.started_at
            + timedelta(minutes=attempt.exam.duration_minutes)
        )

        if timezone.now() > deadline:

            attempt.status = Attempt.Status.EXPIRED

            attempt.save(update_fields=["status"])

            return Response(
                {"error": "Exam time has expired."},
                status=status.HTTP_400_BAD_REQUEST
            )

        answers = request.data.get("answers", [])

        if not isinstance(answers, list):
            return Response(
                {"error": "Answers must be a list."},
                status=status.HTTP_400_BAD_REQUEST
            )

        question_ids = []

        for item in answers:

            if not isinstance(item, dict):
                return Response(
                    {"error": "Each answer must be an object."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            question_ids.append(item.get("question"))

        if len(question_ids) != len(set(question_ids)):
            return Response(
                {"error": "Duplicate question answers are not allowed."},
                status=status.HTTP_400_BAD_REQUEST
            )

        for item in answers:

            question = get_object_or_404(
                Question,
                id=item.get("question"),
                exam=attempt.exam
            )

            choice = get_object_or_404(
                Choice,
                id=item.get("selected_choice"),
                question=question
            )

            AttemptAnswer.objects.update_or_create(
                attempt=attempt,
                question=question,
                defaults={
                    "selected_choice": choice
                }
            )

        total_questions = attempt.exam.questions.count()

        correct_answers = AttemptAnswer.objects.filter(
            attempt=attempt,
            selected_choice__is_correct=True
        ).count()

        if total_questions > 0:

            score = (
                Decimal(correct_answers)
                / Decimal(total_questions)
                * Decimal("100")
            )

        else:
            score = Decimal("0")

        attempt.score = score

        attempt.status = Attempt.Status.SUBMITTED

        attempt.submitted_at = timezone.now()

        attempt.save(
            update_fields=[
                "score",
                "status",
                "submitted_at"
            ]
        )

        return Response(
            {
                "message": "Exam submitted successfully.",
                "total_questions": total_questions,
                "correct_answers": correct_answers,
                "score": str(score),
                "status": attempt.status
            },
            status=status.HTTP_200_OK
        )

class AttemptResultView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, attempt_id):

        attempt = get_object_or_404(
            Attempt.objects.select_related("exam", "student"),
            id=attempt_id,
            student=request.user
        )

        if attempt.status != Attempt.Status.SUBMITTED:
            return Response(
                {"error": "You can only view results after submitting the exam."},
                status=status.HTTP_400_BAD_REQUEST
            )

        questions = Question.objects.filter(
            exam=attempt.exam
        ).prefetch_related("choices")

        saved_answers = AttemptAnswer.objects.filter(
            attempt=attempt
        ).select_related("selected_choice")

        answer_map = {
            answer.question_id: answer.selected_choice
            for answer in saved_answers
        }

        result_details = []

        correct_answers = 0
        unanswered_questions = 0

        for question in questions:

            selected_choice = answer_map.get(question.id)

            correct_choice = next(
                (
                    choice
                    for choice in question.choices.all()
                    if choice.is_correct
                ),
                None
            )

            is_correct = (
                selected_choice is not None
                and selected_choice.is_correct
            )

            if is_correct:
                correct_answers += 1

            if selected_choice is None:
                unanswered_questions += 1

            result_details.append({
                "question_id": question.id,
                "question": question.text,
                "your_answer": (
                    selected_choice.text
                    if selected_choice else None
                ),
                "correct_answer": (
                    correct_choice.text
                    if correct_choice else None
                ),
                "is_correct": is_correct,
                "is_answered": selected_choice is not None,
                "explanation": question.explanation
            })

        return Response(
            {
                "exam": attempt.exam.title,
                "total_questions": questions.count(),
                "correct_answers": correct_answers,
                "unanswered_questions": unanswered_questions,
                "score": str(attempt.score),
                "status": attempt.status,
                "answers": result_details
            },
            status=status.HTTP_200_OK
        )

class SaveAnswerView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, attempt_id):

        attempt = get_object_or_404(
            Attempt.objects.select_related("exam"),
            id=attempt_id,
            student=request.user
        )

        if attempt.status != Attempt.Status.IN_PROGRESS:
            return Response(
                {"error": "This exam is not in progress."},
                status=status.HTTP_400_BAD_REQUEST
            )

        deadline = (
            attempt.started_at
            + timedelta(minutes=attempt.exam.duration_minutes)
        )

        if timezone.now() > deadline:

            attempt.status = Attempt.Status.EXPIRED

            attempt.save(update_fields=["status"])

            return Response(
                {"error": "Exam time has expired."},
                status=status.HTTP_400_BAD_REQUEST
            )

        answer_data = request.data.copy()

        answer_data["attempt"] = attempt.id

        serializer = AttemptAnswerSerializer(
            data=answer_data
        )

        serializer.is_valid(raise_exception=True)

        answer, created = AttemptAnswer.objects.update_or_create(
            attempt=attempt,
            question=serializer.validated_data["question"],
            defaults={
                "selected_choice": serializer.validated_data[
                    "selected_choice"
                ]
            }
        )

        response_serializer = AttemptAnswerSerializer(answer)

        return Response(
            {
                "message": "Answer saved successfully.",
                "answer": response_serializer.data
            },
            status=(
                status.HTTP_201_CREATED
                if created
                else status.HTTP_200_OK
            )
        )