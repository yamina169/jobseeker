from django.contrib import admin
from django.urls import path, include
from jobseeker_backend.matching.views import ResumeMatchingAPI
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include


from accounts.views import activate_user_view
import os
urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/accounts/', include('accounts.urls')), 
     path('activate/<uidb64>/<token>/', activate_user_view, name='activate'),
    path('api/scraper/', include('scraper.urls')),
    path("api/matching/", ResumeMatchingAPI.as_view(), name="resume_matching"),
    path('api/cover_letter/', include('cover_letter_generator.urls')),
    path('api/profiles/', include('profiles.urls')),

    path("api/admin-panel/", include("admin_panel.urls")),
    path("api/interview-training/", include("interview_training.urls")),
]

if settings.DEBUG:
    urlpatterns += static(
        '/cover_letter_generator/document/',
        document_root=os.path.join(settings.BASE_DIR, 'cover_letter_generator', 'document')
    )