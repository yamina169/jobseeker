# admin_panel/urls.py
from django.urls import path
from .views import (
    AdminChangeRoleView, AdminUserListView, AdminToggleActivationView, AdminDeleteUserView,
    AdminStatsView,
    AdminJobsListCreateView, AdminJobDetailView
)

urlpatterns = [
    # users
    path("users/", AdminUserListView.as_view(), name="admin-user-list"),
    
    path("users/<int:user_id>/toggle/", AdminToggleActivationView.as_view(), name="admin-toggle"),
    path("users/<int:user_id>/delete/", AdminDeleteUserView.as_view(), name="admin-delete"),
    # stats
    path("stats/", AdminStatsView.as_view(), name="admin-stats"),
    # jobs/articles (CSV)
    path("jobs/", AdminJobsListCreateView.as_view(), name="admin-jobs"),
    path("jobs/<int:job_id>/", AdminJobDetailView.as_view(), name="admin-job-detail"),
     path("users/<int:user_id>/role/", AdminChangeRoleView.as_view(), name="admin-change-role"),
]
