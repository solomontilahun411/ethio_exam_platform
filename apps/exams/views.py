from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import Exam
from .serializers import ExamSerializer


class ExamListView(generics.ListAPIView):

    serializer_class = ExamSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):

        queryset = Exam.objects.filter(is_active=True)

        grade = self.request.query_params.get("grade")
        subject = self.request.query_params.get("subject")

        if grade:
            queryset = queryset.filter(grade=grade)

        if subject:
            queryset = queryset.filter(subject__name__iexact=subject)

        return queryset


class ExamDetailView(generics.RetrieveAPIView):

    queryset = Exam.objects.filter(is_active=True)
    serializer_class = ExamSerializer
    permission_classes = [AllowAny]