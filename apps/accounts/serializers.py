from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password

from .models import User


class UserRegistrationSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )

    class Meta:
        model = User

        fields = (
            "id",
            "username",
            "email",
            "password",
            "phone",
            "grade",
        )

        read_only_fields = ("id",)

    def create(self, validated_data):

        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email", ""),
            password=validated_data["password"],
            phone=validated_data.get("phone", ""),
            grade=validated_data.get("grade"),
            role=User.Role.STUDENT,
        )

        return user