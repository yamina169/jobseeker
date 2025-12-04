// src/components/interview-training/QAViewer.jsx

import { useState, useEffect } from 'react';

export default function QAViewer({ training, onBack }) {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  // Debug: afficher les données reçues
  console.log('Training reçu dans QAViewer:', training);
  
  // Utiliser exercises depuis content ou directement depuis training
  const exercises = training.exercises || training.content || [];
  
  console.log('Exercices extraits:', exercises);
  console.log('Nombre d\'exercices:', exercises.length);

  const currentExercise = exercises[currentExerciseIndex];
  
  console.log('Exercice courant:', currentExercise);

  const handleNext = () => {
    setShowAnswer(false);
    setCurrentExerciseIndex(prev => 
      prev < exercises.length - 1 ? prev + 1 : prev
    );
  };

  const handlePrevious = () => {
    setShowAnswer(false);
    setCurrentExerciseIndex(prev => prev > 0 ? prev - 1 : prev);
  };

  const handleShowAnswer = () => {
    setShowAnswer(true);
  };

  // Vérifier si les données sont chargées
  useEffect(() => {
    if (exercises.length > 0) {
      console.log('Données disponibles pour affichage');
    } else {
      console.log('Aucune donnée disponible');
    }
  }, [exercises]);

  if (!currentExercise) {
    console.log('Aucun exercice courant - affichage message vide');
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Aucun exercice disponible</p>
        <p className="text-sm text-gray-400 mt-2">
          Type: {training.type} | ID: {training.id}
        </p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-500"
        >
          Retour à la liste
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* En-tête */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <button
            onClick={onBack}
            className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 mb-2"
          >
            ← Retour aux entraînements
          </button>
          <h2 className="text-2xl font-bold text-gray-900">{training.title}</h2>
          <p className="text-gray-600 mt-1">
            Exercice {currentExerciseIndex + 1} sur {exercises.length}
          </p>
        </div>
        
        <div className="text-right">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
            {currentExercise.category || 'Général'}
          </span>
        </div>
      </div>

      {/* Exercice */}
      <div className="space-y-6">
        {/* Question */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {currentExercise.question}
          </h3>

          {!showAnswer ? (
            <button
              onClick={handleShowAnswer}
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Voir la réponse suggérée
            </button>
          ) : (
            <div className="space-y-6">
              {/* Réponse suggérée */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                  <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Réponse suggérée
                </h4>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-gray-800 leading-relaxed whitespace-pre-line">
                    {currentExercise.suggested_answer}
                  </p>
                </div>
              </div>

              {/* Conseils */}
              {currentExercise.tips && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <svg className="w-5 h-5 text-yellow-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    Conseils pour répondre
                  </h4>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-gray-700 leading-relaxed">
                      {currentExercise.tips}
                    </p>
                  </div>
                </div>
              )}

              {/* Structure STAR pour les questions comportementales */}
              {(currentExercise.category === 'Comportemental' || currentExercise.suggested_answer?.includes('STAR')) && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <svg className="w-5 h-5 text-purple-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Méthode STAR
                  </h4>
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <strong className="text-purple-700">S</strong>ituation
                        <p className="text-gray-600 mt-1">Contexte de la situation</p>
                      </div>
                      <div>
                        <strong className="text-purple-700">T</strong>âche
                        <p className="text-gray-600 mt-1">Votre responsabilité</p>
                      </div>
                      <div>
                        <strong className="text-purple-700">A</strong>ction
                        <p className="text-gray-600 mt-1">Ce que vous avez fait</p>
                      </div>
                      <div>
                        <strong className="text-purple-700">R</strong>ésultat
                        <p className="text-gray-600 mt-1">Le résultat obtenu</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Zone de pratique */}
        {showAnswer && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <h4 className="font-medium text-gray-900 mb-3">
              🎯 Votre réponse personnelle
            </h4>
            <textarea
              placeholder="Entraînez-vous à formuler votre propre réponse ici..."
              className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            <div className="mt-3 flex justify-end">
              <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50">
                Enregistrer ma réponse
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center mt-8">
        <button
          onClick={handlePrevious}
          disabled={currentExerciseIndex === 0}
          className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Précédent
        </button>
        
        <div className="flex gap-2">
          {exercises.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentExerciseIndex(index);
                setShowAnswer(false);
              }}
              className={`w-3 h-3 rounded-full ${
                index === currentExerciseIndex
                  ? 'bg-blue-600'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
        
        <button
          onClick={handleNext}
          disabled={currentExerciseIndex === exercises.length - 1}
          className="px-6 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Suivant
        </button>
      </div>
    </div>
  );
}