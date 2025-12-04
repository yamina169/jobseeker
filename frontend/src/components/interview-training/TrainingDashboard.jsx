// src/components/interview-training/TrainingDashboard.jsx

import { useState } from 'react';
import { useInterviewTraining } from '../../hook/useInterviewTraining';
import TrainingGenerator from './TrainingGenerator';
import TrainingList from './TrainingList';
import QuizViewer from './QuizViewer';
import FlashcardViewer from './FlashcardViewer';
import QAViewer from './QAViewer';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import DashboardNavbar from '../DashboardNavbar';
export default function TrainingDashboard() {
  const [activeView, setActiveView] = useState('list');
  const [selectedTraining, setSelectedTraining] = useState(null);
  
  const userId = parseInt(localStorage.getItem('user_id') || '1');
  
  const { trainings, loading, error, generateTraining, refreshTrainings } = 
    useInterviewTraining(userId);

  const handleGenerateTraining = async (trainingData) => {
    try {
      const result = await generateTraining(trainingData);
      setActiveView('list');
      return result;
    } catch (err) {
      console.error('Erreur génération:', err);
    }
  };

  const handleViewTraining = (training) => {
    setSelectedTraining(training);
    
    let viewType;
    switch (training.type) {
      case 'QUIZ':
        viewType = 'quiz';
        break;
      case 'FLASHCARD':
        viewType = 'flashcard';
        break;
      case 'QCM':
        viewType = 'qa';
        break;
      default:
        viewType = 'quiz';
    }
    
    setActiveView(viewType);
  };

  const handleBackToList = () => {
    setActiveView('list');
    setSelectedTraining(null);
  };

  if (loading && trainings.length === 0) {
    return (
      <>
        <DashboardNavbar />
        <LoadingSpinner />
      </>
    );
  }

  if (error && trainings.length === 0) {
    return (
      <>
        <DashboardNavbar />
        <ErrorMessage message={error} onRetry={refreshTrainings} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Ajoutez le DashboardNavbar ici */}
      <DashboardNavbar />
      
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Entraînement aux Entretiens
            </h1>
            <p className="mt-2 text-gray-600">
              Préparez-vous aux entretiens avec des quiz, flashcards et exercices personnalisés
            </p>
          </div>

          {/* Navigation interne */}
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              onClick={() => setActiveView('list')}
              className={`px-4 py-2 rounded-lg font-medium ${
                activeView === 'list'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              Mes Entraînements
            </button>
            <button
              onClick={() => setActiveView('generate')}
              className={`px-4 py-2 rounded-lg font-medium ${
                activeView === 'generate'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              Nouvel Entraînement
            </button>
          </div>

          {/* Contenu principal */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            {activeView === 'generate' && (
              <TrainingGenerator
                onGenerate={handleGenerateTraining}
                onCancel={() => setActiveView('list')}
                loading={loading}
              />
            )}

            {activeView === 'list' && (
              <TrainingList
                trainings={trainings}
                onViewTraining={handleViewTraining}
                onRefresh={refreshTrainings}
                loading={loading}
              />
            )}

            {activeView === 'quiz' && selectedTraining && (
              <QuizViewer
                training={selectedTraining}
                onBack={handleBackToList}
              />
            )}

            {activeView === 'flashcard' && selectedTraining && (
              <FlashcardViewer
                training={selectedTraining}
                onBack={handleBackToList}
              />
            )}

            {activeView === 'qa' && selectedTraining && (
              <QAViewer
                training={selectedTraining}
                onBack={handleBackToList}
              />
            )}
          </div>

          {error && activeView !== 'generate' && (
            <ErrorMessage message={error} onRetry={refreshTrainings} />
          )}
        </div>
      </div>
    </div>
  );
}