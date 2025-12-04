// src/pages/dashboard/AdminUsers.jsx
import React, { useEffect, useState } from "react";
import { adminApi } from "../../services/adminApi";
import AdminLayout from "../../components/AdminLayout";
import UserModal from "../../components/UserModal";
import { 
  EyeIcon, 
  PencilSquareIcon, 
  TrashIcon,
  PlusIcon 
} from "@heroicons/react/24/outline";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalMode, setModalMode] = useState('view');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const token = localStorage.getItem("access_token");

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    setLoading(true);
    try {
      const res = await adminApi.listUsers(token);
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      alert("Impossible de récupérer les utilisateurs");
    } finally {
      setLoading(false);
    }
  }

  const openModal = (user = null, mode = 'view') => {
    setSelectedUser(user);
    setModalMode(mode);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedUser(null);
  };

  const handleSaveUser = async (userData) => {
    try {
      if (modalMode === 'create') {
        await adminApi.createUser(userData, token);
      } else if (modalMode === 'edit') {
        await adminApi.updateUser(selectedUser.id, userData, token);
      }
      fetchUsers();
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
      throw error;
    }
  };

  async function handleToggle(userId) {
    try {
      await adminApi.toggleUser(userId, token);
      fetchUsers();
    } catch (e) {
      console.error(e);
      alert("Erreur lors du changement de statut");
    }
  }

  async function handleDelete(userId) {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    try {
      await adminApi.deleteUser(userId, token);
      fetchUsers();
    } catch (e) {
      console.error(e);
      alert("Erreur suppression");
    }
  }

  const getStatusBadge = (isActive) => (
    <span
      className={`px-2 py-1 rounded-full text-xs font-medium ${
        isActive
          ? "bg-green-100 text-green-800"
          : "bg-red-100 text-red-800"
      }`}
    >
      {isActive ? "Actif" : "Inactif"}
    </span>
  );

  const getRoleBadge = (role) => {
    const roleConfig = {
      admin: { color: "bg-purple-100 text-purple-800", label: "Admin" },
      employer: { color: "bg-blue-100 text-blue-800", label: "Employeur" },
      jobseeker: { color: "bg-gray-100 text-gray-800", label: "Candidat" },
    };
    
    const config = roleConfig[role] || roleConfig.jobseeker;
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Utilisateurs</h1>
            <p className="text-gray-600 mt-1">Gérez les utilisateurs de la plateforme</p>
          </div>
          <button
            onClick={() => openModal(null, 'create')}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            Nouvel Utilisateur
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">{users.length}</div>
            <div className="text-gray-600">Total Utilisateurs</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">
              {users.filter(u => u.is_active).length}
            </div>
            <div className="text-gray-600">Utilisateurs Actifs</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">
              {users.filter(u => u.role === 'admin').length}
            </div>
            <div className="text-gray-600">Administrateurs</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">
              {users.filter(u => u.role === 'employer').length}
            </div>
            <div className="text-gray-600">Employeurs</div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex justify-center items-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Utilisateur
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rôle
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="font-medium text-gray-900">
                            {user.first_name} {user.last_name}
                          </div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getRoleBadge(user.role)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(user.is_active)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openModal(user, 'view')}
                            className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Voir détails"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openModal(user, 'edit')}
                            className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Modifier"
                          >
                            <PencilSquareIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleToggle(user.id)}
                            className="p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                            title="Activer/Désactiver"
                          >
                            {user.is_active ? "Désactiver" : "Activer"}
                          </button>
                          <button
                            onClick={() => handleDelete(user.id)}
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
      </div>

      {/* Modal */}
      <UserModal
        isOpen={isModalOpen}
        onClose={closeModal}
        user={selectedUser}
        mode={modalMode}
        onSave={handleSaveUser}
      />
    </AdminLayout>
  );
}