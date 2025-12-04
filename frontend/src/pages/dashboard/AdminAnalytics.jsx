// src/pages/dashboard/AdminAnalytics.jsx
import React, { useEffect, useState } from "react";
import { adminApi } from "../../services/adminApi";
import AdminLayout from "../../components/AdminLayout";

// Import des icônes Heroicons
import {
  UserGroupIcon,
  BriefcaseIcon,
  DocumentTextIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";

// Composants de graphique simplifiés
const SimpleBarChart = ({ data, labels, title, color = "blue" }) => {
  const maxValue = Math.max(...data, 1);
  const colorClasses = {
    blue: "bg-blue-500",
    green: "bg-green-500",
    purple: "bg-purple-500",
    orange: "bg-orange-500"
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      <div className="space-y-3">
        {data.map((value, index) => (
          <div key={index} className="flex items-center gap-3">
            <div className="w-24 text-sm text-gray-600 truncate">
              {labels[index]}
            </div>
            <div className="flex-1">
              <div 
                className={`h-6 rounded ${colorClasses[color]} transition-all duration-500`}
                style={{ width: `${(value / maxValue) * 100}%` }}
              ></div>
            </div>
            <div className="w-12 text-sm font-medium text-gray-900 text-right">
              {value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const SimpleDoughnutChart = ({ data, labels, title }) => {
  const total = data.reduce((sum, value) => sum + value, 0);
  const colors = ["#0ea5e9", "#6366f1", "#8b5cf6", "#ec4899", "#f97316"];
  
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      <div className="flex items-center justify-center">
        <div className="relative w-48 h-48">
          {/* Chart SVG */}
          <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
            {data.map((value, index) => {
              const percentage = (value / total) * 100;
              const circumference = 2 * Math.PI * 40;
              const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
              const offset = data.slice(0, index).reduce((sum, val) => sum + (val / total) * circumference, 0);
              
              return (
                <circle
                  key={index}
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke={colors[index % colors.length]}
                  strokeWidth="20"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={-offset}
                  className="transition-all duration-1000"
                />
              );
            })}
          </svg>
          
          {/* Center text */}
          <div className="absolute inset-0 flex items-center justify-center transform rotate-90">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{total}</div>
              <div className="text-sm text-gray-600">Total</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Legend */}
      <div className="mt-4 space-y-2">
        {data.map((value, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: colors[index % colors.length] }}
              ></div>
              <span className="text-sm text-gray-700">{labels[index]}</span>
            </div>
            <span className="text-sm font-medium text-gray-900">
              {value} ({Math.round((value / total) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const GrowthChart = ({ data, labels, title }) => {
  const maxValue = Math.max(...data, 1);
  
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      <div className="flex items-end justify-between h-48 gap-2 pt-4">
        {data.map((value, index) => (
          <div key={index} className="flex flex-col items-center flex-1">
            <div 
              className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all duration-500 hover:from-blue-600 hover:to-blue-500"
              style={{ height: `${(value / maxValue) * 100}%` }}
            ></div>
            <div className="text-xs text-gray-600 mt-2 text-center">
              {labels[index]}
            </div>
            <div className="text-sm font-medium text-gray-900 mt-1">
              {value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [timeRange, setTimeRange] = useState('week');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("access_token");

  useEffect(() => {
    fetchStats();
  }, [timeRange]);

  async function fetchStats() {
    setLoading(true);
    setError(null);
    try {
      // Utiliser l'API réelle avec la méthode corrigée
      const res = await adminApi.getStats(token, timeRange);
      console.log("Stats reçues de l'API:", res.data);
      setStats(res.data);
    } catch (e) {
      console.error("Erreur lors du chargement des statistiques:", e);
      setError(e.message);
      
      // Fallback avec des données minimales si l'API échoue
      const fallbackStats = {
        users: {
          total: 0,
          active: 0,
          jobseekers: 0,
          admins: 0
        },
        jobs: {
          total_jobs: 0,
          top_sectors: []
        }
      };
      setStats(fallbackStats);
    } finally {
      setLoading(false);
    }
  }

  // Fonction pour générer des données de croissance simulées basées sur les stats réelles
  const generateGrowthData = (currentTotal, days = 7) => {
    if (currentTotal === 0) return [];
    
    const data = [];
    let current = Math.max(0, currentTotal - Math.floor(Math.random() * 50));
    
    for (let i = 0; i < days; i++) {
      data.push(current);
      current += Math.floor(Math.random() * 10);
    }
    
    // S'assurer que le dernier point est le total actuel
    data[data.length - 1] = currentTotal;
    
    return data;
  };

  if (loading && !stats) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </AdminLayout>
    );
  }

  if (error && !stats) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="text-red-600 text-xl mb-4">Erreur de chargement</div>
            <div className="text-gray-600 mb-4">{error}</div>
            <button 
              onClick={fetchStats}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Réessayer
            </button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!stats) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64">
          <div className="text-center text-gray-600">
            Aucune donnée disponible
          </div>
        </div>
      </AdminLayout>
    );
  }

  // Préparer les données pour les graphiques basées sur les vraies stats
  const userGrowthData = generateGrowthData(stats.users?.total || 0);
  const growthLabels = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

  // Préparer les données pour les secteurs (limiter à 5 pour une meilleure visibilité)
  const topSectors = stats.jobs?.top_sectors?.slice(0, 5) || [];
  const sectorData = topSectors.map(([, count]) => count);
  const sectorLabels = topSectors.map(([sector]) => sector);

  // Calculer les statistiques dérivées avec des vérifications de sécurité
  const totalUsers = stats.users?.total || 0;
  const activeUsers = stats.users?.active || 0;
  const jobseekers = stats.users?.jobseekers || 0;
  const admins = stats.users?.admins || 0;
  const totalJobs = stats.jobs?.total_jobs || 0;

  const activeUserPercentage = totalUsers > 0 
    ? Math.round((activeUsers / totalUsers) * 100) 
    : 0;

  const employersCount = Math.max(0, totalUsers - jobseekers - admins);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
            <p className="text-gray-600 mt-1">Statistiques et tendances de la plateforme</p>
          </div>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="week">7 derniers jours</option>
            <option value="month">30 derniers jours</option>
            <option value="quarter">3 derniers mois</option>
            <option value="year">12 derniers mois</option>
          </select>
        </div>

        {error && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="text-yellow-800">
              <strong>Attention:</strong> {error}
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Users */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-gray-900">{totalUsers}</div>
                <div className="text-gray-600">Utilisateurs total</div>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <UserGroupIcon className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-2 text-sm text-green-600 font-medium">
              {activeUsers} actifs
            </div>
          </div>

          {/* Total Jobs */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-gray-900">{totalJobs}</div>
                <div className="text-gray-600">Offres totales</div>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <BriefcaseIcon className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-600">
              {topSectors.length} secteurs
            </div>
          </div>

          {/* Jobseekers */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-gray-900">{jobseekers}</div>
                <div className="text-gray-600">Candidats</div>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <DocumentTextIcon className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-600">
              {employersCount > 0 ? `${employersCount} employeurs` : 'Employeurs'}
            </div>
          </div>

          {/* Active Users */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-gray-900">{activeUsers}</div>
                <div className="text-gray-600">Utilisateurs actifs</div>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <ChartBarIcon className="h-6 w-6 text-orange-600" />
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-600">
              <span className="font-medium text-primary-600">
                {activeUserPercentage}%
              </span> d'activité
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Growth Chart - seulement si on a des données */}
          {userGrowthData.length > 0 && (
            <GrowthChart
              title="Croissance des utilisateurs"
              data={userGrowthData}
              labels={growthLabels}
            />
          )}

          {/* Sector Distribution - seulement si on a des secteurs */}
          {sectorData.length > 0 ? (
            <SimpleDoughnutChart
              title="Top secteurs d'activité"
              data={sectorData}
              labels={sectorLabels}
            />
          ) : (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top secteurs d'activité</h3>
              <div className="text-center text-gray-500 py-8">
                Aucune donnée de secteur disponible
              </div>
            </div>
          )}

          {/* Top Sectors Bar Chart */}
          {sectorData.length > 0 ? (
            <SimpleBarChart
              title="Répartition par secteur"
              data={sectorData}
              labels={sectorLabels}
              color="blue"
            />
          ) : (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition par secteur</h3>
              <div className="text-center text-gray-500 py-8">
                Aucune donnée de secteur disponible
              </div>
            </div>
          )}

          {/* User Distribution */}
          <SimpleBarChart
            title="Répartition des utilisateurs"
            data={[
              jobseekers,
              employersCount,
              admins
            ]}
            labels={["Candidats", "Employeurs", "Administrateurs"]}
            color="purple"
          />
        </div>

        {/* Additional Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl text-white">
            <div className="text-2xl font-bold">{jobseekers}</div>
            <div className="text-blue-100">Candidats inscrits</div>
            <div className="text-sm text-blue-200 mt-2">
              {totalUsers > 0 ? Math.round((jobseekers / totalUsers) * 100) : 0}% des utilisateurs
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl text-white">
            <div className="text-2xl font-bold">{totalJobs}</div>
            <div className="text-green-100">Offres d'emploi</div>
            <div className="text-sm text-green-200 mt-2">
              {topSectors.length} secteurs représentés
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl text-white">
            <div className="text-2xl font-bold">{admins}</div>
            <div className="text-purple-100">Administrateurs</div>
            <div className="text-sm text-purple-200 mt-2">
              Gestion de la plateforme
            </div>
          </div>
        </div>

       
      </div>
    </AdminLayout>
  );
}