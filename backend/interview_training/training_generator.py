# interview_training/training_generator.py

import ollama
import json
import re

class InterviewTrainingGenerator:
    def __init__(self, model_name="gemma3"):
        self.model_name = model_name
    
    def safe_generate(self, prompt, max_retries=3):
        """Generate content with error handling and retries"""
        for attempt in range(max_retries):
            try:
                response = ollama.generate(
                    model=self.model_name,
                    prompt=prompt,
                    options={
                        'temperature': 0.7,
                        'top_p': 0.9,
                    }
                )
                return response['response']
            except Exception as e:
                print(f"Tentative {attempt + 1} échouée: {e}")
                if attempt == max_retries - 1:
                    raise RuntimeError(f"Erreur Ollama après {max_retries} tentatives: {str(e)}")
                continue
    
    def extract_json_from_response(self, response):
        """Extract JSON from Ollama response"""
        try:
            # Chercher le JSON dans la réponse
            json_match = re.search(r'\{.*\}', response, re.DOTALL)
            if json_match:
                json_str = json_match.group()
                return json.loads(json_str)
            else:
                # Si pas de JSON trouvé, essayer de parser directement
                return json.loads(response)
        except json.JSONDecodeError as e:
            print(f"Réponse brute: {response}")
            raise RuntimeError(f"Erreur de parsing JSON: {e}")
    
    def generate_quiz_training(self, cv_data, title="Quiz d'entretien", num_questions=10):
        """Generate quiz questions based on CV data"""
        
        prompt = f"""
        En tant que coach en entretien d'embauche, génère {num_questions} questions de quiz basées sur ce CV.

        Données du CV:
        {json.dumps(cv_data, ensure_ascii=False, indent=2)}

        IMPORTANT: Réponds UNIQUEMENT avec du JSON valide dans ce format exact:

        {{
            "questions": [
                {{
                    "question": "Texte de la question claire et précise",
                    "correct_answer": "Réponse correcte détaillée",
                    "explanation": "Explication pédagogique",
                    "category": "Technique|Comportemental|Expérience|Culture",
                    "difficulty": "EASY|MEDIUM|HARD"
                }}
            ]
        }}

        Assure-toi que le JSON est valide et bien formaté.
        """
        
        print("Envoi du prompt à Ollama...")
        response = self.safe_generate(prompt)
        print(f"Réponse reçue d'Ollama: {response}")
        
        quiz_data = self.extract_json_from_response(response)
        return quiz_data.get('questions', [])
    
    def generate_flashcards(self, cv_data, title="Flashcards entretien", num_cards=15):
        """Generate flashcards for interview preparation"""
        
        prompt = f"""
        Crée {num_cards} flashcards pour préparer un entretien d'embauche basé sur ce CV.

        Données du CV:
        {json.dumps(cv_data, ensure_ascii=False, indent=2)}

        Les flashcards doivent couvrir:
        - Concepts techniques liés aux compétences
        - Questions d'entretien courantes
        - Mots-clés du domaine
        - Situations comportementales

        IMPORTANT: Réponds UNIQUEMENT avec du JSON valide dans ce format exact:

        {{
            "flashcards": [
                {{
                    "front": "Question ou concept à maîtriser",
                    "back": "Réponse détaillée ou explication",
                    "category": "Technique|Comportemental|Culture|Général"
                }}
            ]
        }}

        Assure-toi que le JSON est valide et bien formaté.
        """
        
        print("Génération de flashcards...")
        response = self.safe_generate(prompt)
        print(f"Réponse reçue d'Ollama: {response}")
        
        flashcard_data = self.extract_json_from_response(response)
        return flashcard_data.get('flashcards', [])
    
    def generate_qa_exercises(self, cv_data, title="Q&A Entretien", num_exercises=8):
        """Generate Q&A exercises with suggested answers"""
        
        prompt = f"""
        Génère {num_exercises} exercices questions-réponses pour un entretien d'embauche basé sur ce CV.

        Données du CV:
        {json.dumps(cv_data, ensure_ascii=False, indent=2)}

        Inclus:
        - Questions techniques spécifiques au domaine
        - Questions comportementales (méthode STAR)
        - Questions sur les projets réalisés
        - Questions de motivation et valeurs

        IMPORTANT: Réponds UNIQUEMENT avec du JSON valide dans ce format exact:

        {{
            "exercises": [
                {{
                    "question": "Question typique d'entretien",
                    "suggested_answer": "Réponse structurée et professionnelle",
                    "tips": "Conseils pratiques pour bien répondre",
                    "category": "Technique|Comportemental|Motivation|Projet"
                }}
            ]
        }}

        Assure-toi que le JSON est valide et bien formaté.
        """
        
        print("Génération de Q&A...")
        response = self.safe_generate(prompt)
        print(f"Réponse reçue d'Ollama: {response}")
        
        qa_data = self.extract_json_from_response(response)
        return qa_data.get('exercises', [])