from django.db import models

# Create your models here.



# interview_training/models.py

from django.db import models
from accounts.models import JobSeeker  # Adaptez selon votre structure

class InterviewTraining(models.Model):
    TRAINING_TYPES = [
        ('QUIZ', 'Quiz'),
        ('QCM', 'Question à Choix Multiple'),
        ('FLASHCARD', 'Flashcards'),
        ('SCENARIO', 'Mise en situation'),
    ]
    
    user = models.ForeignKey(JobSeeker, on_delete=models.CASCADE, related_name='interview_trainings')
    title = models.CharField(max_length=255)
    training_type = models.CharField(max_length=20, choices=TRAINING_TYPES)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'interview_training'
    
    def __str__(self):
        return f"{self.title} - {self.get_training_type_display()}"

class QuizQuestion(models.Model):
    training = models.ForeignKey(InterviewTraining, on_delete=models.CASCADE, related_name='quiz_questions')
    question = models.TextField()
    correct_answer = models.TextField()
    explanation = models.TextField(blank=True)
    category = models.CharField(max_length=100, blank=True)
    difficulty = models.CharField(max_length=20, choices=[
        ('EASY', 'Facile'),
        ('MEDIUM', 'Moyen'),
        ('HARD', 'Difficile')
    ], default='MEDIUM')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'quiz_question'
    
    def __str__(self):
        return f"Quiz: {self.question[:50]}..."

class Flashcard(models.Model):
    training = models.ForeignKey(InterviewTraining, on_delete=models.CASCADE, related_name='flashcards')
    front = models.TextField()
    back = models.TextField()
    category = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'flashcard'
    
    def __str__(self):
        return f"Flashcard: {self.front[:50]}..."

class QAExercise(models.Model):
    training = models.ForeignKey(InterviewTraining, on_delete=models.CASCADE, related_name='qa_exercises')
    question = models.TextField()
    suggested_answer = models.TextField()
    tips = models.TextField(blank=True)
    category = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'qa_exercise'
    
    def __str__(self):
        return f"Q&A: {self.question[:50]}..."

class TrainingSession(models.Model):
    training = models.ForeignKey(InterviewTraining, on_delete=models.CASCADE, related_name='sessions')
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    score = models.FloatField(null=True, blank=True)
    total_questions = models.IntegerField(default=0)
    correct_answers = models.IntegerField(default=0)
    
    class Meta:
        db_table = 'training_session'
    
    def __str__(self):
        return f"Session: {self.training.title} - {self.started_at}"