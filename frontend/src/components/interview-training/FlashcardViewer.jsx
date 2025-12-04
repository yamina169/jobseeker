// src/components/interview-training/FlashcardViewer.jsx

import { useState } from 'react';

export default function FlashcardViewer({ training, onBack }) {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Utiliser flashcards depuis content ou directement depuis training
  const flashcards = training.flashcards || training.content || [];

  const currentCard = flashcards[currentCardIndex];

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentCardIndex(prev => 
      prev < flashcards.length - 1 ? prev + 1 : prev
    );
  };

  const handlePrevious = () => {
    setIsFlipped(false);
    setCurrentCardIndex(prev => prev > 0 ? prev - 1 : prev);
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  if (!currentCard) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Aucune flashcard disponible</p>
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
            Carte {currentCardIndex + 1} sur {flashcards.length}
          </p>
        </div>
        
        <div className="text-right">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
            {currentCard.category}
          </span>
        </div>
      </div>

      {/* Flashcard */}
      <div className="flex justify-center mb-8">
        <div 
          className="w-full max-w-2xl h-80 cursor-pointer perspective"
          onClick={handleFlip}
        >
          <div className={`relative w-full h-full transition-transform duration-500 transform-style-preserve-3d ${
            isFlipped ? 'rotate-y-180' : ''
          }`}>
            {/* Face avant */}
            <div className={`absolute inset-0 backface-hidden bg-white border-2 border-blue-200 rounded-xl shadow-lg p-8 flex items-center justify-center ${
              isFlipped ? 'opacity-0' : 'opacity-100'
            }`}>
              <div className="text-center">
                <div className="text-blue-500 text-sm font-medium mb-2">
                  QUESTION
                </div>
                <h3 className="text-2xl font-semibold text-gray-900">
                  {currentCard.front}
                </h3>
                <p className="text-gray-500 mt-4 text-sm">
                  Cliquez pour voir la réponse
                </p>
              </div>
            </div>

            {/* Face arrière */}
            <div className={`absolute inset-0 backface-hidden bg-blue-50 border-2 border-blue-300 rounded-xl shadow-lg p-8 flex items-center justify-center rotate-y-180 ${
              isFlipped ? 'opacity-100' : 'opacity-0'
            }`}>
              <div className="text-center">
                <div className="text-green-500 text-sm font-medium mb-2">
                  RÉPONSE
                </div>
                <p className="text-lg text-gray-800 leading-relaxed">
                  {currentCard.back}
                </p>
                <p className="text-gray-500 mt-4 text-sm">
                  Cliquez pour voir la question
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <button
          onClick={handlePrevious}
          disabled={currentCardIndex === 0}
          className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Précédent
        </button>
        
        <div className="flex gap-2">
          {flashcards.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentCardIndex(index);
                setIsFlipped(false);
              }}
              className={`w-3 h-3 rounded-full ${
                index === currentCardIndex
                  ? 'bg-blue-600'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
        
        <button
          onClick={handleNext}
          disabled={currentCardIndex === flashcards.length - 1}
          className="px-6 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Suivant
        </button>
      </div>

      {/* Styles pour les animations 3D */}
      <style jsx>{`
        .perspective {
          perspective: 1000px;
        }
        .transform-style-preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
}