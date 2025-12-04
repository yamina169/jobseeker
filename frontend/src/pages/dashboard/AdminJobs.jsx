// src/pages/dashboard/AdminJobs.jsx
import React, { useEffect, useState } from "react";
import { adminApi } from "../../services/adminApi";
import AdminLayout from "../../components/AdminLayout";
import JobModal from "../../components/JobModal"; 
import JobDetails from "../../components/JobDetails";
import { 
  PlusIcon,
  EyeIcon,
  PencilSquareIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  FunnelIcon
} from "@heroicons/react/24/outline";

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [modalMode, setModalMode] = useState('view');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSector, setSelectedSector] = useState('');
  const token = localStorage.getItem("access_token");

  useEffect(() => { 
    fetchJobs(); 
  }, [page, searchTerm, selectedSector]);

  async function fetchJobs() {
    setLoading(true);
    try {
      const res = await adminApi.listJobs({ 
        page, 
        limit, 
        keyword: searchTerm,
        sector: selectedSector 
      }, token);
      setJobs(res.data.jobs);
      setTotal(res.data.total_jobs);
    } catch (e) {
      console.error(e);
      alert("Erreur récupération jobs");
    } finally {
      setLoading(false);
    }
  }

  const openModal = (job = null, mode = 'view') => {
    setSelectedJob(job);
    setModalMode(mode);
    setIsModalOpen(true);
  };

  const openDetails = (job) => {
    setSelectedJob(job);
    setIsDetailsOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedJob(null);
  };

  const closeDetails = () => {
    setIsDetailsOpen(false);
    setSelectedJob(null);
  };

  const handleSaveJob = async (jobData) => {
    try {
      if (modalMode === 'create') {
        await adminApi.createJob(jobData, token);
      } else if (modalMode === 'edit') {
        await adminApi.updateJob(selectedJob.job_id, jobData, token);
      }
      fetchJobs();
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
      throw error;
    }
  };

  async function handleDelete(jobId) {
    if (!window.confirm("Supprimer cette offre ?")) return;
    try {
      await adminApi.deleteJob(jobId, token);
      fetchJobs();
    } catch (e) {
      console.error(e);
      alert("Erreur suppression job");
    }
  }

  // Extraire les secteurs uniques pour le filtre
  const sectors = [...new Set(jobs.map(job => job.sector).filter(Boolean))];

  const getContractBadge = (contract) => {
    const contractConfig = {
      'CDI': { color: 'bg-green-100 text-green-800', label: 'CDI' },
      'CDD': { color: 'bg-blue-100 text-blue-800', label: 'CDD' },
      'Freelance': { color: 'bg-purple-100 text-purple-800', label: 'Freelance' },
      'Stage': { color: 'bg-orange-100 text-orange-800', label: 'Stage' },
      'full-time': { color: 'bg-green-100 text-green-800', label: 'Full Time' },
      'part-time': { color: 'bg-yellow-100 text-yellow-800', label: 'Part Time' }
    };
    
    const config = contractConfig[contract] || { color: 'bg-gray-100 text-gray-800', label: contract };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const getSectorBadge = (sector) => (
    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
      {sector || 'Non spécifié'}
    </span>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion des Offres</h1>
            <p className="text-gray-600 mt-1">Gérez les offres d'emploi de la plateforme</p>
          </div>
          <button
            onClick={() => openModal(null, 'create')}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
          >
            <PlusIcon className="h-5 w-5" />
            Nouvelle Offre
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">{total}</div>
            <div className="text-gray-600">Total Offres</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">
              {jobs.filter(j => j.contract === 'CDI').length}
            </div>
            <div className="text-gray-600">Offres CDI</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">
              {sectors.length}
            </div>
            <div className="text-gray-600">Secteurs</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">
              {jobs.filter(j => j.contract === 'Stage').length}
            </div>
            <div className="text-gray-600">Stages</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher une offre..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
            
            {/* Sector Filter */}
            <div className="w-full md:w-64">
              <div className="relative">
                <FunnelIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  value={selectedSector}
                  onChange={(e) => setSelectedSector(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none"
                >
                  <option value="">Tous les secteurs</option>
                  {sectors.map(sector => (
                    <option key={sector} value={sector}>{sector}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Jobs Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex justify-center items-center p-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">💼</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune offre trouvée</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || selectedSector ? 
                  "Aucune offre ne correspond à vos critères de recherche." : 
                  "Commencez par créer votre première offre d'emploi."
                }
              </p>
              {!searchTerm && !selectedSector && (
                <button
                  onClick={() => openModal(null, 'create')}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  <PlusIcon className="h-5 w-5" />
                  Créer une offre
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Offre
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Société
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contrat
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Secteur
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {jobs.map((job) => (
                    <tr key={job.job_id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div 
                            className="font-medium text-gray-900 cursor-pointer hover:text-primary-600 transition-colors"
                            onClick={() => openDetails(job)}
                          >
                            {job.title}
                          </div>
                          {job.region && (
                            <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                              <span>📍</span>
                              {job.region}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-gray-900 font-medium">{job.company}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getContractBadge(job.contract)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getSectorBadge(job.sector)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openDetails(job)}
                            className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Voir détails"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openModal(job, 'edit')}
                            className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Modifier"
                          >
                            <PencilSquareIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(job.job_id)}
                            className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {jobs.length > 0 && (
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <div className="text-sm text-gray-600">
              Affichage de {(page - 1) * limit + 1} à {Math.min(page * limit, total)} sur {total} offres
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Précédent
              </button>
              <span className="px-3 py-2 text-sm text-gray-600">
                Page {page} sur {Math.ceil(total / limit)}
              </span>
              <button
                disabled={page * limit >= total}
                onClick={() => setPage(p => p + 1)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Suivant
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <JobModal
        isOpen={isModalOpen}
        onClose={closeModal}
        job={selectedJob}
        mode={modalMode}
        onSave={handleSaveJob}
      />

      <JobDetails
        job={selectedJob}
        isOpen={isDetailsOpen}
        onClose={closeDetails}
      />
    </AdminLayout>
  );
}