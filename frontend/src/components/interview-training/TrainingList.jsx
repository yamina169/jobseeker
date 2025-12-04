// src/components/interview-training/TrainingList.jsx

import { useState, useEffect } from 'react';
import { interviewTrainingAPI } from '../../services/interviewTrainingAPI';
import LoadingSpinner from '../common/LoadingSpinner';

export default function TrainingList({ trainings, onViewTraining, onRefresh, loading }) {
  const [detailedTrainings, setDetailedTrainings] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState({});

  const loadTrainingDetails = async (trainingId) => {
    setLoadingDetails(prev => ({ ...prev, [trainingId]: true }));
    try {
      const details = await interviewTrainingAPI.getTraining(trainingId);
      setDetailedTrainings(prev => {
        const filtered = prev.filter(t => t.id !== trainingId);
        return [...filtered, details];
      });
    } catch (err) {
      console.error('Erreur chargement détails:', err);
    } finally {
      setLoadingDetails(prev => ({ ...prev, [trainingId]: false }));
    }
  };

  useEffect(() => {
    // Charger les détails pour tous les entraînements
    trainings.forEach(training => {
      if (!detailedTrainings.find(dt => dt.id === training.id)) {
        loadTrainingDetails(training.id);
      }
    });
  }, [trainings]);

  const getTrainingIcon = (type) => {
    switch (type) {
      case 'QUIZ':
        return '📝';
      case 'FLASHCARD':
        return '🎴';
      case 'QCM':
        return '💬';
      default:
        return '📚';
    }
  };

  const getTypeDisplay = (type) => {
    const types = {
      'QUIZ': 'Quiz',
      'FLASHCARD': 'Flashcards', 
      'QCM': 'Questions-Réponses'
    };
    return types[type] || type;
  };

  if (trainings.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">📚</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Aucun entraînement
        </h3>
        <p className="text-gray-500 mb-4">
          Commencez par générer votre premier entraînement
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Mes Entraînements ({trainings.length})
        </h2>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {loading ? 'Actualisation...' : 'Actualiser'}
        </button>
      </div>

      <div className="grid gap-4">
        {trainings.map((training) => {
          const details = detailedTrainings.find(dt => dt.id === training.id);
          const isLoading = loadingDetails[training.id];

          return (
            <div
              key={training.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <div className="text-2xl">
                    {getTrainingIcon(training.type)}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {training.title}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {getTypeDisplay(training.type)} • {training.item_count} questions • 
                      Créé le {training.created_at}
                    </p>
                    
                    {isLoading && (
                      <div className="mt-2">
                        <LoadingSpinner size="small" />
                      </div>
                    )}
                    
                    {details && !isLoading && (
                      <div className="mt-3 space-y-2">
                        {/* Quiz */}
                        {training.type === 'QUIZ' && (details.questions || details.content) && (
                          <div className="text-sm text-gray-600">
                            {(details.questions || details.content).slice(0, 2).map((q, idx) => (
                              <div key={idx} className="flex items-start mt-1">
                                <span className="text-blue-500 mr-2">•</span>
                                <span className="line-clamp-2">{q.question}</span>
                              </div>
                            ))}
                            {(details.questions || details.content).length > 2 && (
                              <p className="text-gray-500 text-xs mt-1">
                                +{(details.questions || details.content).length - 2} autres questions
                              </p>
                            )}
                          </div>
                        )}
                        
                        {/* Flashcards */}
                        {training.type === 'FLASHCARD' && (details.flashcards || details.content) && (
                          <div className="text-sm text-gray-600">
                            {(details.flashcards || details.content).slice(0, 2).map((card, idx) => (
                              <div key={idx} className="flex items-start mt-1">
                                <span className="text-green-500 mr-2">•</span>
                                <span className="line-clamp-2">
                                  <strong>Q:</strong> {card.front}
                                </span>
                              </div>
                            ))}
                            {(details.flashcards || details.content).length > 2 && (
                              <p className="text-gray-500 text-xs mt-1">
                                +{(details.flashcards || details.content).length - 2} autres cartes
                              </p>
                            )}
                          </div>
                        )}
                        
                        {/* Q&A */}
                        {training.type === 'QCM' && (details.exercises || details.content) && (
                          <div className="text-sm text-gray-600">
                            {(details.exercises || details.content).slice(0, 2).map((ex, idx) => (
                              <div key={idx} className="flex items-start mt-1">
                                <span className="text-purple-500 mr-2">•</span>
                                <span className="line-clamp-2">{ex.question}</span>
                              </div>
                            ))}
                            {(details.exercises || details.content).length > 2 && (
                              <p className="text-gray-500 text-xs mt-1">
                                +{(details.exercises || details.content).length - 2} autres exercices
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                
                <button
                  onClick={() => onViewTraining(details || training)}
                  disabled={isLoading}
                  className="ml-4 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {isLoading ? 'Chargement...' : 'Ouvrir'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}