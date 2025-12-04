# admin_panel/serializers.py
from rest_framework import serializers
from django.conf import settings
from django.apps import apps

UserModel = apps.get_model(settings.AUTH_USER_MODEL)

class AdminUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserModel
        fields = ['id', 'email', 'first_name', 'last_name', 'role', 'is_active']

# serializer léger pour une ligne job (CSV)
class JobCSVSerializer(serializers.Serializer):
    job_id = serializers.IntegerField(required=False)
    source = serializers.CharField(allow_blank=True, required=False)
    title = serializers.CharField(allow_blank=True, required=False)
    company = serializers.CharField(allow_blank=True, required=False)
    region = serializers.CharField(allow_blank=True, required=False)
    sector = serializers.CharField(allow_blank=True, required=False)
    short_description = serializers.CharField(allow_blank=True, required=False)
    full_description = serializers.CharField(allow_blank=True, required=False)
    education = serializers.CharField(allow_blank=True, required=False)
    experience = serializers.CharField(allow_blank=True, required=False)
    contract = serializers.CharField(allow_blank=True, required=False)
    skills = serializers.CharField(allow_blank=True, required=False)
    salary = serializers.CharField(allow_blank=True, required=False)
    date = serializers.CharField(allow_blank=True, required=False)
    url = serializers.CharField(allow_blank=True, required=False)
