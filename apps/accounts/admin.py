from django.contrib import admin
from .models import User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):

    list_display = ("username", "email", "role", "grade", "phone", "is_active")
    list_filter = ("role", "grade", "is_active")
    search_fields = ("username", "email", "phone")
    ordering = ("username",)