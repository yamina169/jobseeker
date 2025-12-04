import time
from django.shortcuts import render

# Create your views here.
# admin_panel/views.py
import os
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
from django.shortcuts import get_object_or_404
from django.apps import apps

from accounts.models import JobSeeker

from .permissions import IsAdminRole
from .serializers import AdminUserSerializer, JobCSVSerializer
from . import utils_csv as csv_utils

UserModel = apps.get_model(settings.AUTH_USER_MODEL)

class AdminUserListView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        users = UserModel.objects.all()
        serializer = AdminUserSerializer(users, many=True)
        return Response(serializer.data)

class AdminToggleActivationView(APIView):
    permission_classes = [IsAdminRole]

    def patch(self, request, user_id):
        user = get_object_or_404(UserModel, id=user_id)
        user.is_active = not user.is_active
        user.save()
        return Response({"message": "Status mis à jour", "is_active": user.is_active})

class AdminDeleteUserView(APIView):
    permission_classes = [IsAdminRole]

    def delete(self, request, user_id):
        user = get_object_or_404(UserModel, id=user_id)
        user.delete()
        return Response({"message": "Utilisateur supprimé"}, status=status.HTTP_200_OK)


# ---------- Stats ----------
class AdminStatsView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        total_users = UserModel.objects.count()
        active_users = UserModel.objects.filter(is_active=True).count()
        jobseekers = UserModel.objects.filter(role="jobseeker").count()
        admins = UserModel.objects.filter(role="admin").count()

        # jobs CSV stats
        jobs = csv_utils.read_all_jobs()
        total_jobs = len(jobs)
        # secteurs top 10
        sectors = {}
        for j in jobs:
            s = (j.get("sector") or "").strip()
            if s:
                sectors[s] = sectors.get(s, 0) + 1
        top_sectors = sorted(sectors.items(), key=lambda x: -x[1])[:10]

        return Response({
            "users": {"total": total_users, "active": active_users, "jobseekers": jobseekers, "admins": admins},
            "jobs": {"total_jobs": total_jobs, "top_sectors": top_sectors}
        })


# ---------- Jobs (articles) CRUD in CSV ----------
class AdminJobsListCreateView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        # support pagination & keyword & sector similar à ton GetJobsFromCSV
        page = int(request.GET.get("page", 1))
        limit = int(request.GET.get("limit", 10))
        keyword = request.GET.get("keyword", "").strip().lower()
        sector_filter = request.GET.get("sector", "").strip().lower()

        all_rows = csv_utils.read_all_jobs()

        # filter keyword
        if keyword:
            def match_keyword(job):
                for field in ["title", "company", "region", "sector", "short_description", "full_description", "skills"]:
                    if keyword in (job.get(field) or "").lower():
                        return True
                return False
            all_rows = [r for r in all_rows if match_keyword(r)]

        # filter sector
        if sector_filter:
            sectors = [s.strip() for s in sector_filter.split(",") if s.strip()]
            all_rows = [r for r in all_rows if any(s in (r.get("sector") or "").lower() for s in sectors)]

        total_jobs = len(all_rows)
        total_pages = (total_jobs + limit - 1) // limit
        start = (page - 1) * limit
        end = start + limit
        paginated = all_rows[start:end]

        return Response({
            "page": page, "limit": limit, "total_jobs": total_jobs, "total_pages": total_pages, "count": len(paginated), "jobs": paginated
        })

    def post(self, request):
        # create new job (append to CSV). Accept JSON body with job fields.
        serializer = JobCSVSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        data = serializer.validated_data
        # ensure 'url' present (used to deduplicate); if absent, create synthetic url
        if not data.get("url"):
            data["url"] = f"admin://{int(time.time()*1000)}"
        res = csv_utils.append_jobs([data], source="admin")
        return Response(res, status=status.HTTP_201_CREATED)


class AdminJobDetailView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request, job_id):
        jobs = csv_utils.read_all_jobs()
        for j in jobs:
            if str(j.get("job_id")) == str(job_id):
                return Response(j)
        return Response({"error": "job not found"}, status=status.HTTP_404_NOT_FOUND)

    def put(self, request, job_id):
        serializer = JobCSVSerializer(data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        ok = csv_utils.update_job(job_id, serializer.validated_data)
        if ok:
            return Response({"message": "Job mis à jour"})
        return Response({"error": "update failed or job not found"}, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, job_id):
        ok = csv_utils.delete_job(job_id)
        if ok:
            return Response({"message": "Job supprimé"})
        return Response({"error": "job not found"}, status=status.HTTP_404_NOT_FOUND)




class AdminChangeRoleView(APIView):
    permission_classes = [IsAdminRole]

    def patch(self, request, user_id):
        user = get_object_or_404(JobSeeker, id=user_id)

        new_role = request.data.get("role")

        if new_role not in ["admin", "jobseeker"]:
            return Response(
                {"error": "Role invalide. Utilise 'admin' ou 'jobseeker'."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.role = new_role
        user.save()

        return Response({
            "message": "Role mis à jour avec succès.",
            "id": user.id,
            "email": user.email,
            "nouveau_role": user.role
        })
