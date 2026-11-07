from django.urls import path

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .views import UserRegistrationView


urlpatterns = [
    # Student registration
    path(
        "register/",
        UserRegistrationView.as_view(),
        name="user-register"
    ),

    # User login - returns access and refresh tokens
    path(
        "login/",
        TokenObtainPairView.as_view(),
        name="token_obtain_pair"
    ),

    # Refresh access token
    path(
        "refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh"
    ),
]