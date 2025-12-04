// Version avec palette violette et bouton logout
import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  HomeIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  UserGroupIcon,
  BriefcaseIcon,
  Bars3Icon,
  XMarkIcon,
  ArrowRightOnRectangleIcon,
  UserCircleIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";

const AdminLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openUserMenu, setOpenUserMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const userMenuRef = useRef();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setOpenUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const menuItems = [
    {
      name: "Dashboard",
      icon: <HomeIcon className="h-5 w-5" />,
      path: "/dashboard/admin",
    },
    {
      name: "Utilisateurs",
      icon: <UserGroupIcon className="h-5 w-5" />,
      path: "/dashboard/admin/users",
    },
    {
      name: "Offres",
      icon: <BriefcaseIcon className="h-5 w-5" />,
      path: "/dashboard/admin/jobs",
    },
    {
      name: "Analytics",
      icon: <ChartBarIcon className="h-5 w-5" />,
      path: "/dashboard/admin/analytics",
    },
    {
      name: "Paramètres",
      icon: <Cog6ToothIcon className="h-5 w-5" />,
      path: "/dashboard/admin/settings",
    },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Sidebar avec palette violette */}
      <div
        className={`bg-white shadow-xl border-r border-gray-200 ${
          sidebarOpen ? "w-64" : "w-20"
        } transition-all duration-300 flex flex-col`}
      >
        {/* Header violet */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-purple-400 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-xl text-purple-800">
                  Admin
                </h1>
                <p className="text-xs text-purple-600">Dashboard</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation violette */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group ${
                  active
                    ? "bg-purple-50 text-purple-700 border border-purple-200 shadow-sm"
                    : "text-gray-700 hover:bg-purple-50 hover:text-purple-600"
                }`}
              >
                <div
                  className={`p-2 rounded-lg transition-colors ${
                    active
                      ? "bg-purple-100 text-purple-600"
                      : "bg-gray-100 text-gray-500 group-hover:bg-purple-100 group-hover:text-purple-500"
                  }`}
                >
                  {item.icon}
                </div>
                {sidebarOpen && (
                  <span className={`font-medium ${
                    active ? "text-purple-700" : "text-gray-700 group-hover:text-purple-600"
                  }`}>
                    {item.name}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Section utilisateur et déconnexion */}
        <div className="p-4 border-t border-gray-200 space-y-2">
          {/* Bouton toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center gap-2 p-3 text-purple-600 hover:bg-purple-50 rounded-xl transition-colors border border-purple-200 hover:border-purple-300"
          >
            {sidebarOpen ? (
              <>
                <XMarkIcon className="h-5 w-5" />
                <span className="font-medium">Réduire</span>
              </>
            ) : (
              <Bars3Icon className="h-5 w-5" />
            )}
          </button>
          
          {/* Bouton de déconnexion */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 p-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors border border-red-200 hover:border-red-300"
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5" />
            {sidebarOpen && <span className="font-medium">Déconnexion</span>}
          </button>
        </div>
      </div>

      {/* Main Content avec Header */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header avec infos utilisateur */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between px-6 py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {menuItems.find(item => isActive(item.path))?.name || 'Dashboard'}
              </h1>
              <p className="text-gray-600 text-sm mt-1">
                {location.pathname === '/dashboard/admin' 
                  ? 'Vue d\'ensemble de votre plateforme' 
                  : `Gestion des ${menuItems.find(item => isActive(item.path))?.name.toLowerCase()}`
                }
              </p>
            </div>
            
            {/* Menu utilisateur */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setOpenUserMenu(!openUserMenu)}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center">
                  <UserCircleIcon className="h-6 w-6 text-white" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900">Administrateur</p>
                  <p className="text-sm text-gray-500">Admin</p>
                </div>
                <ChevronDownIcon className={`h-4 w-4 text-gray-500 transition-transform ${
                  openUserMenu ? 'rotate-180' : ''
                }`} />
              </button>

              {/* Dropdown menu */}
              {openUserMenu && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="font-medium text-gray-900">Administrateur</p>
                    <p className="text-sm text-gray-500">admin@jobseeker.com</p>
                  </div>
                  
                  <div className="py-2">
                    <Link
                      to="/dashboard/admin/settings"
                      className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setOpenUserMenu(false)}
                    >
                      <Cog6ToothIcon className="h-5 w-5 text-gray-500" />
                      <span>Paramètres du compte</span>
                    </Link>
                    
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <ArrowRightOnRectangleIcon className="h-5 w-5" />
                      <span>Déconnexion</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Contenu principal */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;