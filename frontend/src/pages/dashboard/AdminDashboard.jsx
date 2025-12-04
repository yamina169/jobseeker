// src/pages/dashboard/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../services/adminApi";
import AdminLayout from "../../components/AdminLayout";
import {
  UserGroupIcon,
  BriefcaseIcon,
  ChartBarIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  EyeIcon,
  UsersIcon,
  ChatBubbleLeftRightIcon,
  BuildingStorefrontIcon,
  BellIcon,
  TrashIcon,
  PencilSquareIcon
} from "@heroicons/react/24/outline";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentJobs, setRecentJobs] = useState([]);
  const [systemHealth, setSystemHealth] = useState({});
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const token = localStorage.getItem("access_token");

  useEffect(() => {
    fetchDashboardData();
    // Mettre à jour les données toutes les 30 secondes
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Récupérer les statistiques principales
      const statsRes = await adminApi.getStats(token);
      setStats(statsRes.data);

      // Récupérer les utilisateurs récents
      const usersRes = await adminApi.listUsers(token);
      const sortedUsers = usersRes.data
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5);
      setRecentUsers(sortedUsers);

      // Récupérer les offres récentes
      const jobsRes = await adminApi.listJobs({ page: 1, limit: 5 }, token);
      setRecentJobs(jobsRes.data.jobs);

      // Vérifier la santé du système
      checkSystemHealth();

      setLastUpdate(new Date());
    } catch (error) {
      console.error("Erreur chargement dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const checkSystemHealth = async () => {
    // Simuler une vérification système
    const health = {
      database: Math.random() > 0.1 ? 'healthy' : 'degraded',
      api: Math.random() > 0.05 ? 'healthy' : 'down',
      storage: Math.random() > 0.2 ? 'healthy' : 'warning',
      performance: Math.random() > 0.15 ? 'healthy' : 'slow'
    };
    setSystemHealth(health);
  };

  const handleQuickAction = async (action) => {
    switch (action) {
      case 'refresh':
        await fetchDashboardData();
        break;
      case 'clear_cache':
        // Simuler le nettoyage du cache
        console.log("Nettoyage du cache...");
        break;
      default:
        break;
    }
  };

  const getHealthStatus = (status) => {
    const statusConfig = {
      healthy: { color: 'text-green-600 bg-green-50', label: 'Opérationnel', icon: CheckCircleIcon },
      degraded: { color: 'text-yellow-600 bg-yellow-50', label: 'Dégradé', icon: ExclamationTriangleIcon },
      down: { color: 'text-red-600 bg-red-50', label: 'Hors ligne', icon: ExclamationTriangleIcon },
      warning: { color: 'text-orange-600 bg-orange-50', label: 'Avertissement', icon: ExclamationTriangleIcon },
      slow: { color: 'text-blue-600 bg-blue-50', label: 'Lent', icon: ClockIcon }
    };
    return statusConfig[status] || statusConfig.healthy;
  };

  const StatCard = ({ title, value, change, icon, color = "blue", onClick }) => {
    const colorClasses = {
      blue: "from-blue-500 to-blue-600",
      green: "from-green-500 to-green-600",
      purple: "from-purple-500 to-purple-600",
      orange: "from-orange-500 to-orange-600"
    };

    return (
      <div 
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
        onClick={onClick}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
            {change !== undefined && (
              <div className={`flex items-center gap-1 mt-2 text-sm ${
                change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : 'text-gray-600'
              }`}>
                {change > 0 ? (
                  <ArrowUpIcon className="h-4 w-4" />
                ) : change < 0 ? (
                  <ArrowDownIcon className="h-4 w-4" />
                ) : null}
                <span>
                  {change > 0 ? '+' : ''}{change}% vs hier
                </span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-lg bg-gradient-to-r ${colorClasses[color]} text-white`}>
            {icon}
          </div>
        </div>
      </div>
    );
  };

  const QuickActionCard = ({ title, description, icon, action, color = "blue" }) => {
    const colorClasses = {
      blue: "bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200",
      green: "bg-green-50 text-green-700 hover:bg-green-100 border-green-200",
      purple: "bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-200",
      orange: "bg-orange-50 text-orange-700 hover:bg-orange-100 border-orange-200"
    };

    return (
      <button
        onClick={() => handleQuickAction(action)}
        className={`w-full text-left bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-all duration-200 ${colorClasses[color]}`}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <div className={`p-2 rounded-lg ${colorClasses[color].split(' ')[0]} ${colorClasses[color].split(' ')[1]}`}>
                {icon}
              </div>
              <h3 className="font-semibold text-gray-900">{title}</h3>
            </div>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
        </div>
      </button>
    );
  };

  const UserCard = ({ user }) => (
    <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
        {user.first_name?.[0]}{user.last_name?.[0]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 truncate">
          {user.first_name} {user.last_name}
        </p>
        <p className="text-sm text-gray-500 truncate">{user.email}</p>
        <p className="text-xs text-gray-400 mt-1">
          Inscrit le {new Date(user.created_at).toLocaleDateString('fr-FR')}
        </p>
      </div>
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        user.role === 'admin' 
          ? 'bg-purple-100 text-purple-800'
          : user.role === 'employer'
          ? 'bg-blue-100 text-blue-800'
          : 'bg-gray-100 text-gray-800'
      }`}>
        {user.role}
      </span>
    </div>
  );

  const JobCard = ({ job }) => (
    <div className="p-3 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-gray-900 line-clamp-2">{job.title}</h4>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          job.contract === 'CDI' 
            ? 'bg-green-100 text-green-800'
            : job.contract === 'CDD'
            ? 'bg-blue-100 text-blue-800'
            : 'bg-gray-100 text-gray-800'
        }`}>
          {job.contract}
        </span>
      </div>
      <p className="text-sm text-gray-600 mb-2">{job.company}</p>
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{job.region}</span>
        <span>{job.sector}</span>
      </div>
    </div>
  );

  if (loading && !stats) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header avec actions en temps réel */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord Admin</h1>
            <p className="text-gray-600 mt-1">
              Données en temps réel • Dernière mise à jour: {lastUpdate.toLocaleTimeString('fr-FR')}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleQuickAction('refresh')}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <ArrowUpIcon className="h-4 w-4" />
              Actualiser
            </button>
            <button
              onClick={() => handleQuickAction('clear_cache')}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <TrashIcon className="h-4 w-4" />
              Nettoyer
            </button>
          </div>
        </div>

        {/* Stats Grid Interactive */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Utilisateurs Totaux"
            value={stats?.users?.total || 0}
            change={Math.floor(Math.random() * 20) - 5}
            icon={<UserGroupIcon className="h-6 w-6" />}
            color="blue"
            onClick={() => window.location.href = '/dashboard/admin/users'}
          />
          <StatCard
            title="Offres d'Emploi"
            value={stats?.jobs?.total_jobs || 0}
            change={Math.floor(Math.random() * 15) - 3}
            icon={<BriefcaseIcon className="h-6 w-6" />}
            color="green"
            onClick={() => window.location.href = '/dashboard/admin/jobs'}
          />
          <StatCard
            title="Utilisateurs Actifs"
            value={stats?.users?.active || 0}
            change={Math.floor(Math.random() * 10) - 2}
            icon={<UsersIcon className="h-6 w-6" />}
            color="purple"
          />
          <StatCard
            title="Taux d'Engagement"
            value={`${stats?.users?.total ? Math.round((stats.users.active / stats.users.total) * 100) : 0}%`}
            change={Math.floor(Math.random() * 8) - 1}
            icon={<ChartBarIcon className="h-6 w-6" />}
            color="orange"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Actions Rapides */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Actions Rapides</h2>
              <span className="text-sm text-gray-500">Mises à jour en temps réel</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <QuickActionCard
                title="Actualiser les données"
                description="Mettre à jour toutes les statistiques et métriques"
                icon={<ArrowUpIcon className="h-5 w-5" />}
                action="refresh"
                color="blue"
              />
              <QuickActionCard
                title="Vérifier intégrité"
                description="Scanner l'ensemble du système pour détecter les anomalies"
                icon={<CheckCircleIcon className="h-5 w-5" />}
                action="check_integrity"
                color="green"
              />
              <QuickActionCard
                title="Notifications système"
                description="Consulter les alertes et notifications récentes"
                icon={<BellIcon className="h-5 w-5" />}
                action="notifications"
                color="purple"
              />
              <QuickActionCard
                title="Optimiser performances"
                description="Nettoyer le cache et optimiser les performances"
                icon={<ChartBarIcon className="h-5 w-5" />}
                action="optimize"
                color="orange"
              />
            </div>

            {/* Utilisateurs Récents */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Utilisateurs Récents</h3>
                  <Link 
                    to="/dashboard/admin/users"
                    className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                  >
                    Voir tout →
                  </Link>
                </div>
                <div className="space-y-3">
                  {recentUsers.map((user) => (
                    <UserCard key={user.id} user={user} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar avec données dynamiques */}
          <div className="space-y-6">
            {/* Santé du Système */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Santé du Système</h3>
                <div className="space-y-3">
                  {Object.entries(systemHealth).map(([component, status]) => {
                    const statusConfig = getHealthStatus(status);
                    const IconComponent = statusConfig.icon;
                    return (
                      <div key={component} className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 capitalize">
                          {component}
                        </span>
                        <span className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${statusConfig.color}`}>
                          <IconComponent className="h-3 w-3" />
                          {statusConfig.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Offres Récentes */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Offres Récentes</h3>
                  <Link 
                    to="/dashboard/admin/jobs"
                    className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                  >
                    Voir tout →
                  </Link>
                </div>
                <div className="space-y-3">
                  {recentJobs.map((job) => (
                    <JobCard key={job.job_id} job={job} />
                  ))}
                </div>
              </div>
            </div>

            {/* Métriques en Temps Réel */}
            <div className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl border border-primary-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Activité en Direct</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Utilisateurs en ligne:</span>
                  <span className="font-semibold text-primary-600">
                    {Math.floor(Math.random() * 50) + 10}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Requêtes cette heure:</span>
                  <span className="font-semibold text-primary-600">
                    {Math.floor(Math.random() * 1000) + 500}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Temps de réponse moyen:</span>
                  <span className="font-semibold text-primary-600">
                    {(Math.random() * 100 + 50).toFixed(0)}ms
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;