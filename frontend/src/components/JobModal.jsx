// src/components/JobModal.jsx
import React, { useState, useEffect } from "react";
import OffreModal from "../components/OffreModal"; 

import { 
  BriefcaseIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  DocumentTextIcon
} from "@heroicons/react/24/outline";

const JobModal = ({ 
  isOpen, 
  onClose, 
  job: initialJob, 
  mode = "view",
  onSave 
}) => {
  const [job, setJob] = useState({});
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Debug
  useEffect(() => {
    console.log("🎯 JobModal - Props reçues:", { isOpen, mode, job: initialJob });
  }, [isOpen, mode, initialJob]);

  useEffect(() => {
    if (isOpen) {
      setJob(initialJob || {});
      setErrors({});
      console.log("📝 JobModal: Données initialisées");
    } else {
      console.log("🚫 JobModal: Modal fermé");
    }
  }, [isOpen, initialJob]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("💾 JobModal: Soumission du formulaire");
    
    // Validation
    const newErrors = {};
    if (!job.title?.trim()) newErrors.title = "Le titre est requis";
    if (!job.company?.trim()) newErrors.company = "La société est requise";
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      console.log("💾 JobModal: Appel de onSave avec:", job);
      await onSave(job);
      console.log("✅ JobModal: Sauvegarde réussie, fermeture");
      onClose(); // Fermer après sauvegarde
    } catch (error) {
      console.error("❌ JobModal: Erreur sauvegarde:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setJob(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const getTitle = () => {
    switch (mode) {
      case 'create': return 'Créer une nouvelle offre';
      case 'edit': return 'Modifier l\'offre';
      default: return 'Détails de l\'offre';
    }
  };

  const getIconClass = (hasError = false) => 
    `w-5 h-5 ${hasError ? 'text-red-500' : 'text-gray-400'}`;

  console.log("🎨 JobModal: Rendu - isOpen:", isOpen);

  return (
    <OffreModal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={getTitle()}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Titre */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <div className="flex items-center gap-2">
              <BriefcaseIcon className={getIconClass(errors.title)} />
              Titre de l'offre *
            </div>
          </label>
          <input
            type="text"
            required
            value={job.title || ''}
            onChange={(e) => handleChange('title', e.target.value)}
            disabled={mode === 'view'}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${
              errors.title ? 'border-red-300' : 'border-gray-300'
            } ${mode === 'view' ? 'bg-gray-50' : 'bg-white'}`}
            placeholder="Ex: Développeur Full Stack React/Node.js"
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600">{errors.title}</p>
          )}
        </div>

        {/* Société et Contrat */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center gap-2">
                <BuildingOfficeIcon className={getIconClass(errors.company)} />
                Société *
              </div>
            </label>
            <input
              type="text"
              required
              value={job.company || ''}
              onChange={(e) => handleChange('company', e.target.value)}
              disabled={mode === 'view'}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors ${
                errors.company ? 'border-red-300' : 'border-gray-300'
              } ${mode === 'view' ? 'bg-gray-50' : 'bg-white'}`}
              placeholder="Nom de l'entreprise"
            />
            {errors.company && (
              <p className="mt-1 text-sm text-red-600">{errors.company}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de contrat
            </label>
            <select
              value={job.contract || ''}
              onChange={(e) => handleChange('contract', e.target.value)}
              disabled={mode === 'view'}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            >
              <option value="">Sélectionner un contrat</option>
              <option value="CDI">CDI</option>
              <option value="CDD">CDD</option>
              <option value="Freelance">Freelance</option>
              <option value="Stage">Stage</option>
              <option value="Alternance">Alternance</option>
            </select>
          </div>
        </div>

        {/* Secteur et Localisation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Secteur d'activité
            </label>
            <input
              type="text"
              value={job.sector || ''}
              onChange={(e) => handleChange('sector', e.target.value)}
              disabled={mode === 'view'}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="Ex: Technologie, Santé, Finance..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center gap-2">
                <MapPinIcon className={getIconClass()} />
                Localisation
              </div>
            </label>
            <input
              type="text"
              value={job.region || ''}
              onChange={(e) => handleChange('region', e.target.value)}
              disabled={mode === 'view'}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="Ex: Paris, Lyon, Remote..."
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <div className="flex items-center gap-2">
              <DocumentTextIcon className={getIconClass()} />
              Description du poste
            </div>
          </label>
          <textarea
            rows={6}
            value={job.description || ''}
            onChange={(e) => handleChange('description', e.target.value)}
            disabled={mode === 'view'}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors resize-vertical"
            placeholder="Décrivez les missions, responsabilités et compétences requises..."
          />
        </div>

        {/* Actions */}
        {mode !== 'view' && (
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => {
                console.log("🚫 JobModal: Bouton Annuler cliqué");
                onClose();
              }}
              className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors font-medium flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Sauvegarde...
                </>
              ) : mode === 'create' ? (
                'Créer l\'offre'
              ) : (
                'Modifier l\'offre'
              )}
            </button>
          </div>
        )}

        {/* Bouton de fermeture pour le mode view */}
        {mode === 'view' && (
          <div className="flex justify-end pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => {
                console.log("🚫 JobModal: Bouton Fermer cliqué (mode view)");
                onClose();
              }}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              Fermer
            </button>
          </div>
        )}
      </form>
    </OffreModal>
  );
};

export default JobModal;