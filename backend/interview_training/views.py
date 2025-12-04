# interview_training/views.py

import json
from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views import View
from django.contrib.auth.decorators import login_required
from .models import InterviewTraining, QuizQuestion, Flashcard, QAExercise, TrainingSession
from .training_generator import InterviewTrainingGenerator
from accounts.models import JobSeeker

@method_decorator(csrf_exempt, name='dispatch')
class GenerateTrainingView(View):
    def post(self, request):
        try:
            data = json.loads(request.body)
            user_id = data.get('user_id')
            training_type = data.get('training_type')
            title = data.get('title', 'Entraînement entretien')
            num_items = data.get('num_items', 10)
            
            print(f"Données reçues - user_id: {user_id}, type: {training_type}, titre: {title}, items: {num_items}")
            
            # Récupérer le job seeker
            job_seeker = get_object_or_404(JobSeeker, id=user_id)
            
            # Extraire les données du CV
            cv_data = self.extract_cv_data(job_seeker)
            print(f"Données CV extraites: {cv_data}")
            
            # Initialiser le générateur
            generator = InterviewTrainingGenerator()
            
            # Créer l'entraînement
            training = InterviewTraining.objects.create(
                user=job_seeker,
                title=title,
                training_type=training_type
            )
            print(f"Training créé avec ID: {training.id}")
            
            # Variables pour stocker le contenu généré
            generated_content = []
            
            # Générer le contenu selon le type
            if training_type == 'QUIZ':
                print("Génération de quiz...")
                questions = generator.generate_quiz_training(cv_data, title, num_items)
                print(f"Questions générées: {len(questions)}")
                
                for i, q in enumerate(questions):
                    print(f"Création question {i+1}: {q.get('question', '')[:50]}...")
                    quiz_question = QuizQuestion.objects.create(
                        training=training,
                        question=q.get('question', ''),
                        correct_answer=q.get('correct_answer', ''),
                        explanation=q.get('explanation', ''),
                        category=q.get('category', 'Général'),
                        difficulty=q.get('difficulty', 'MEDIUM')
                    )
                    # Ajouter à la réponse
                    generated_content.append({
                        'id': quiz_question.id,
                        'question': quiz_question.question,
                        'correct_answer': quiz_question.correct_answer,
                        'explanation': quiz_question.explanation,
                        'category': quiz_question.category,
                        'difficulty': quiz_question.difficulty
                    })
                
            elif training_type == 'FLASHCARD':
                print("Génération de flashcards...")
                flashcards = generator.generate_flashcards(cv_data, title, num_items)
                print(f"Flashcards générées: {len(flashcards)}")
                
                for i, card in enumerate(flashcards):
                    print(f"Création flashcard {i+1}: {card.get('front', '')[:50]}...")
                    flashcard = Flashcard.objects.create(
                        training=training,
                        front=card.get('front', ''),
                        back=card.get('back', ''),
                        category=card.get('category', 'Général')
                    )
                    generated_content.append({
                        'id': flashcard.id,
                        'front': flashcard.front,
                        'back': flashcard.back,
                        'category': flashcard.category
                    })
                
            elif training_type in ['QCM', 'SCENARIO']:
                print("Génération de Q&A...")
                exercises = generator.generate_qa_exercises(cv_data, title, num_items)
                print(f"Exercices générés: {len(exercises)}")
                
                for i, ex in enumerate(exercises):
                    print(f"Création exercice {i+1}: {ex.get('question', '')[:50]}...")
                    qa_exercise = QAExercise.objects.create(
                        training=training,
                        question=ex.get('question', ''),
                        suggested_answer=ex.get('suggested_answer', ''),
                        tips=ex.get('tips', ''),
                        category=ex.get('category', 'Général')
                    )
                    generated_content.append({
                        'id': qa_exercise.id,
                        'question': qa_exercise.question,
                        'suggested_answer': qa_exercise.suggested_answer,
                        'tips': qa_exercise.tips,
                        'category': qa_exercise.category
                    })
            
            # Construire la réponse AVEC le contenu généré
            response_data = {
                'success': True,
                'training_id': training.id,
                'training_type': training_type,
                'title': title,
                'items_generated': len(generated_content),
                'message': f'Entraînement {training_type} généré avec succès',
                'content': generated_content
            }
            
            # Ajouter le contenu selon le type pour plus de clarté
            if training_type == 'QUIZ':
                response_data['questions'] = generated_content
            elif training_type == 'FLASHCARD':
                response_data['flashcards'] = generated_content
            elif training_type in ['QCM', 'SCENARIO']:
                response_data['exercises'] = generated_content
            
            print(f"Réponse envoyée avec {len(generated_content)} items")
            return JsonResponse(response_data)
            
        except Exception as e:
            import traceback
            print(f"ERREUR dans GenerateTrainingView: {str(e)}")
            print(traceback.format_exc())
            return JsonResponse({
                'success': False,
                'error': str(e)
            }, status=500)
    
    def extract_cv_data(self, job_seeker):
        """Extraire les données du CV depuis les modèles existants"""
        cv_data = {
            'profile': {
                'email': job_seeker.user.email if hasattr(job_seeker, 'user') else '',
            },
            'experiences': [],
            'formations': [],
            'skills': [],
            'projects': []
        }
        
        # Exemple - adaptez selon vos modèles
        try:
            if hasattr(job_seeker, 'experiences'):
                experiences = list(job_seeker.experiences.values(
                    'title', 'company', 'description'
                ))
                cv_data['experiences'] = experiences
                print(f"Expériences trouvées: {len(experiences)}")
        except Exception as e:
            print(f"Erreur extraction expériences: {e}")
            
        return cv_data

class GetTrainingView(View):
    def get(self, request, training_id):
        training = get_object_or_404(InterviewTraining, id=training_id)
        
        data = {
            'id': training.id,
            'title': training.title,
            'type': training.training_type,
            'created_at': training.created_at.strftime('%Y-%m-%d %H:%M'),
        }
        
        if training.training_type == 'QUIZ':
            data['questions'] = list(training.quiz_questions.values(
                'id', 'question', 'correct_answer', 'explanation', 'category', 'difficulty'
            ))
        elif training.training_type == 'FLASHCARD':
            data['flashcards'] = list(training.flashcards.values(
                'id', 'front', 'back', 'category'
            ))
        elif training.training_type in ['QCM', 'SCENARIO']:
            data['exercises'] = list(training.qa_exercises.values(
                'id', 'question', 'suggested_answer', 'tips', 'category'
            ))
        
        return JsonResponse(data)

class ListTrainingsView(View):
    def get(self, request, user_id):
        job_seeker = get_object_or_404(JobSeeker, id=user_id)
        trainings = InterviewTraining.objects.filter(user=job_seeker).order_by('-created_at')
        
        data = []
        for training in trainings:
            data.append({
                'id': training.id,
                'title': training.title,
                'type': training.training_type,
                'type_display': training.get_training_type_display(),
                'created_at': training.created_at.strftime('%Y-%m-%d %H:%M'),
                'item_count': self.get_item_count(training)
            })
        
        return JsonResponse({'trainings': data})
    
    def get_item_count(self, training):
        if training.training_type == 'QUIZ':
            return training.quiz_questions.count()
        elif training.training_type == 'FLASHCARD':
            return training.flashcards.count()
        elif training.training_type in ['QCM', 'SCENARIO']:
            return training.qa_exercises.count()
        return 0

