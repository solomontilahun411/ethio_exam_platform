from rest_framework import serializers
from .models import Attempt, AttemptAnswer


class AttemptSerializer(serializers.ModelSerializer):

    class Meta:
        model = Attempt
        fields = (
            "id",
            "student",
            "exam",
            "started_at",
            "submitted_at",
            "score",
            "status",
        )

        read_only_fields = (
            "id",
            "student",
            "started_at",
            "submitted_at",
            "score",
            "status",
        )


class AttemptAnswerSerializer(serializers.ModelSerializer):

    class Meta:
        model = AttemptAnswer
        fields = (
            "id",
            "attempt",
            "question",
            "selected_choice",
            "selected_at",
        )

        read_only_fields = (
            "id",
            "selected_at",
        )

    def validate(self, attrs):

        attempt = attrs["attempt"]
        question = attrs["question"]
        selected_choice = attrs["selected_choice"]

        if question.exam_id != attempt.exam_id:
            raise serializers.ValidationError(
                "This question does not belong to this exam."
            )

        if selected_choice.question_id != question.id:
            raise serializers.ValidationError(
                "This choice does not belong to this question."
            )

        if attempt.status != Attempt.Status.IN_PROGRESS:
            raise serializers.ValidationError(
                "This exam attempt is not in progress."
            )

        return attrs