// src/services/interviewTrainingAPI.js

const API_BASE_URL = 'http://localhost:8000/api/interview-training';

export const interviewTrainingAPI = {
  // Générer un nouvel entraînement
  async generateTraining(trainingData) {
    const response = await fetch(`${API_BASE_URL}/generate/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(trainingData),
    });
    
    if (!response.ok) {
      throw new Error('Erreur lors de la génération de l\'entraînement');
    }
    
    return await response.json();
  },

  // Récupérer un entraînement spécifique
  async getTraining(trainingId) {
    const response = await fetch(`${API_BASE_URL}/training/${trainingId}/`);
    
    if (!response.ok) {
      throw new Error('Erreur lors de la récupération de l\'entraînement');
    }
    
    return await response.json();
  },

  // Lister tous les entraînements d'un utilisateur
  async listTrainings(userId) {
    const response = await fetch(`${API_BASE_URL}/user/${userId}/trainings/`);
    
    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des entraînements');
    }
    
    return await response.json();
  },
};