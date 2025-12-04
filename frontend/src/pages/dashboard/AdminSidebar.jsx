import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  HomeIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  UserGroupIcon,
  BriefcaseIcon,
} from "@heroicons/react/24/outline";

const AdminSidebar = () => {
  const [open, setOpen] = useState(true);
  const location = useLocation();

  const menu = [
    { name: "Dashboard", icon: <HomeIcon className="h-5" />, path: "/dashboard/admin" },
    { name: "Utilisateurs", icon: <UserGroupIcon className="h-5" />, path: "/dashboard/admin/users" },
    { name: "Jobs", icon: <BriefcaseIcon className="h-5" />, path: "/dashboard/admin/jobs" },
    { name: "Analytics", icon: <ChartBarIcon className="h-5" />, path: "/dashboard/admin/analytics" },
    { name: "Paramètres", icon: <Cog6ToothIcon className="h-5" />, path: "/dashboard/admin/settings" },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <aside className={`bg-white shadow-md transition-all ${open ? "w-64" : "w-20"} duration-300`}>
      {/* Header avec couleur personnalisée */}
      <div className="p-4 font-bold text-xl border-b text-blue-800">Admin</div>

      <nav className="mt-4 flex flex-col gap-1">
        {menu.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 p-3 rounded-md transition-all duration-200 ${
                active
                  ? "bg-blue-50 text-blue-700 border-r-4 border-blue-600"
                  : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
              }`}
            >
              {/* Icône avec couleur conditionnelle */}
              <div className={
                active 
                  ? "text-blue-600" 
                  : "text-gray-500 group-hover:text-blue-500"
              }>
                {item.icon}
              </div>
              {open && (
                <span className={`font-medium ${
                  active ? "text-blue-700" : "text-gray-700"
                }`}>
                  {item.name}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bouton toggle avec couleur personnalisée */}
      <button
        className="absolute bottom-4 left-4 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
        onClick={() => setOpen(!open)}
      >
        {open ? "<" : ">"}
      </button>
    </aside>
  );
};

export default AdminSidebar;