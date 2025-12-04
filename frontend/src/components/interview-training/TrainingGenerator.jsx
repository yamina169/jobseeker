// src/components/interview-training/TrainingGenerator.jsx

import { useState } from 'react';

export default function TrainingGenerator({ onGenerate, onCancel, loading }) {
  const [formData, setFormData] = useState({
    training_type: 'QUIZ',
    title: '',
    num_items: 10,
  });

  const trainingTypes = [
    { value: 'QUIZ', label: 'Quiz', description: 'Questions avec réponses et explications' },
    { value: 'FLASHCARD', label: 'Flashcards', description: 'Cartes mémoire pour révision' },
    { value: 'QCM', label: 'Questions-Réponses', description: 'Exercices pratiques avec conseils' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await onGenerate(formData);
      // Réinitialiser le formulaire après succès
      setFormData({
        training_type: 'QUIZ',
        title: '',
        num_items: 10,
      });
    } catch (err) {
      // L'erreur est gérée dans le hook parent
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Générer un nouvel entraînement
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Type d'entraînement */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Type d'entraînement
          </label>
          <div className="grid gap-3">
            {trainingTypes.map((type) => (
              <label
                key={type.value}
                className={`relative flex cursor-pointer rounded-lg border p-4 focus:outline-none ${
                  formData.training_type === type.value
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="training_type"
                  value={type.value}
                  checked={formData.training_type === type.value}
                  onChange={(e) => handleChange('training_type', e.target.value)}
                  className="sr-only"
                />
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center">
                    <div className="text-sm">
                      <p className="font-medium text-gray-900">
                        {type.label}
                      </p>
                      <p className="text-gray-500">
                        {type.description}
                      </p>
                    </div>
                  </div>
                  {formData.training_type === type.value && (
                    <div className="shrink-0 text-blue-600">
                      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="12" fill="#fff" opacity="0.2" />
                        <path
                          d="M7 13l3 3 7-7"
                          stroke="currentColor"
                          strokeWidth={1.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Titre */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Titre de l'entraînement
          </label>
          <input
            type="text"
            id="title"
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="Ex: Quiz technique Django, Flashcards développement web..."
            required
          />
        </div>

        {/* Nombre d'items */}
        <div>
          <label htmlFor="num_items" className="block text-sm font-medium text-gray-700 mb-2">
            Nombre de questions ({formData.num_items})
          </label>
          <input
            type="range"
            id="num_items"
            min="5"
            max="20"
            value={formData.num_items}
            onChange={(e) => handleChange('num_items', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>5</span>
            <span>10</span>
            <span>15</span>
            <span>20</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Génération...' : 'Générer l\'entraînement'}
          </button>
        </div>
      </form>
    </div>
  );
}