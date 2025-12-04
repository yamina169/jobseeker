// src/components/interview-training/QuizViewer.jsx

import { useState } from 'react';

export default function QuizViewer({ training, onBack }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [userAnswers, setUserAnswers] = useState({});

  const questions = training.questions || [];

  const currentQuestion = questions[currentQuestionIndex];

  const handleNext = () => {
    setShowAnswer(false);
    setCurrentQuestionIndex(prev => 
      prev < questions.length - 1 ? prev + 1 : prev
    );
  };

  const handlePrevious = () => {
    setShowAnswer(false);
    setCurrentQuestionIndex(prev => prev > 0 ? prev - 1 : prev);
  };

  const handleShowAnswer = () => {
    setShowAnswer(true);
  };

  if (!currentQuestion) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Aucune question disponible</p>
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
            Question {currentQuestionIndex + 1} sur {questions.length}
          </p>
        </div>
        
        <div className="text-right">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
            {currentQuestion.difficulty}
          </span>
          <span className="ml-2 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
            {currentQuestion.category}
          </span>
        </div>
      </div>

      {/* Question */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {currentQuestion.question}
        </h3>

        {!showAnswer ? (
          <button
            onClick={handleShowAnswer}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Voir la réponse
          </button>
        ) : (
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Réponse correcte:</h4>
              <p className="text-gray-700 bg-green-50 border border-green-200 rounded-lg p-4">
                {currentQuestion.correct_answer}
              </p>
            </div>
            
            {currentQuestion.explanation && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Explication:</h4>
                <p className="text-gray-600 bg-blue-50 border border-blue-200 rounded-lg p-4">
                  {currentQuestion.explanation}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <button
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Précédent
        </button>
        
        <div className="flex gap-2">
          {questions.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentQuestionIndex(index);
                setShowAnswer(false);
              }}
              className={`w-3 h-3 rounded-full ${
                index === currentQuestionIndex
                  ? 'bg-blue-600'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
        
        <button
          onClick={handleNext}
          disabled={currentQuestionIndex === questions.length - 1}
          className="px-6 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Suivant
        </button>
      </div>
    </div>
  );
}