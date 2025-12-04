# interview_training/urls.py

from django.urls import path
from . import views

urlpatterns = [
    path('generate/', views.GenerateTrainingView.as_view(), name='generate_training'),
    path('training/<int:training_id>/', views.GetTrainingView.as_view(), name='get_training'),
    path('user/<int:user_id>/trainings/', views.ListTrainingsView.as_view(), name='list_trainings'),
  
]