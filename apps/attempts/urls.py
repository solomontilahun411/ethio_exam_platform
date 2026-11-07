from django.urls import path

from .views import StartAttemptView, SubmitAttemptView


from django.urls import path
from .views import (
    StartAttemptView,
    SubmitAttemptView,
    AttemptResultView,
    SaveAnswerView,
)

urlpatterns = [
    path(
        "exams/<int:exam_id>/start/",
        StartAttemptView.as_view(),
        name="start-attempt"
    ),
    path(
        "<int:attempt_id>/submit/",
        SubmitAttemptView.as_view(),
        name="submit-attempt"
    ),
    path(
        "<int:attempt_id>/result/",
        AttemptResultView.as_view(),
        name="attempt-result"
    ),
    path(
    "<int:attempt_id>/answers/",
    SaveAnswerView.as_view(),
    name="save-answer"
),

]