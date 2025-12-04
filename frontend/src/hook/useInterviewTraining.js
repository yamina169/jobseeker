// src/hooks/useInterviewTraining.js

import { useState, useEffect } from 'react';
import { interviewTrainingAPI } from '../services/interviewTrainingAPI';

export const useInterviewTraining = (userId) => {
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Charger les entraînements
  const loadTrainings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await interviewTrainingAPI.listTrainings(userId);
      setTrainings(data.trainings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Générer un nouvel entraînement
  const generateTraining = async (trainingData) => {
    try {
      setLoading(true);
      setError(null);
      const result = await interviewTrainingAPI.generateTraining({
        ...trainingData,
        user_id: userId,
      });
      
      // Recharger la liste après génération
      await loadTrainings();
      
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Charger les entraînements au montage
  useEffect(() => {
    if (userId) {
      loadTrainings();
    }
  }, [userId]);

  return {
    trainings,
    loading,
    error,
    generateTraining,
    refreshTrainings: loadTrainings,
  };
};