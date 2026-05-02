import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import supabase from "../../supabaseClient";
import Loader from "../../components/loader/Loader";

import {
  FaFolderOpen,
  FaCalendarAlt,
  FaSignOutAlt,
  FaSchool,
  FaChevronRight,
  FaChartLine,
} from "react-icons/fa";

import { MdDashboard } from "react-icons/md";

export default function Sidebar() {
  const [hovered, setHovered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();

  const collapsed = !hovered;

  // 🔥 LOGOUT WITH LOADER
  const handleLogout = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    localStorage.clear();
    setTimeout(() => {
      navigate("/login");
      setLoading(false);
    }, 800);
  };

  const menuItems = [
    { name: "Dashboard", path: "/", icon: <MdDashboard />, color: "blue" },
    { name: "Schools", path: "/team", icon: <FaSchool />, color: "emerald" },
    { name: "Projects", path: "/projects", icon: <FaFolderOpen />, color: "purple" },
    { name: "Calendar", path: "/calendar", icon: <FaCalendarAlt />, color: "orange" },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {loading && <Loader />}

      {!collapsed && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998] lg:hidden"
          onClick={() => setHovered(false)}
        />
      )}

      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`
          fixed top-0 left-0 h-screen
          bg-gradient-to-b from-gray-900 via-gray-900 to-gray-800
          border-r border-gray-700/50
          transition-all duration-300 ease-in-out
          z-[9999] shadow-2xl
          ${collapsed ? "w-20" : "w-64"}
        `}
      >

        {/* TOP LOGO */}
        <div className={`
          relative h-20 flex items-center
          border-b border-gray-700/50
          ${collapsed ? "justify-center px-2" : "justify-start px-4"}
        `}>
          <div className="relative flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-emerald-500 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xl">SM</span>
            </div>

            {!collapsed && (
              <span className="text-white font-bold text-lg">
                SchoolManager
              </span>
            )}
          </div>
        </div>

        {/* MENU */}
        <div className="flex-1 overflow-y-auto py-6">
          <div className="space-y-1 px-3">

            {menuItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                onMouseEnter={() => setHoveredItem(item.name)}
                onMouseLeave={() => setHoveredItem(null)}
                className={`
                  relative group flex items-center gap-3 px-3 py-2.5 rounded-xl
                  transition-all duration-200
                  ${isActive(item.path) 
                    ? "bg-white/10 text-white" 
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                  }
                  ${collapsed ? "justify-center" : "justify-start"}
                `}
              >

                <div className="text-xl">
                  {item.icon}
                </div>

                {!collapsed && (
                  <span className="text-sm font-medium">{item.name}</span>
                )}

                {collapsed && hoveredItem === item.name && (
                  <div className="fixed left-[76px] z-[10000] px-3 py-1.5 bg-gray-800 text-white text-xs rounded-lg">
                    {item.name}
                  </div>
                )}
              </Link>
            ))}
          </div>
        </div>

        {/* LOGOUT */}
        <div className="absolute bottom-0 w-full p-3 border-t border-gray-700/50">
          <button
            onClick={handleLogout}
            className={`
              flex items-center gap-3 px-3 py-2.5 rounded-xl
              w-full text-red-400 hover:text-white hover:bg-red-500/10
              ${collapsed ? "justify-center" : "justify-start"}
            `}
          >
            <FaSignOutAlt />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    </>
  );
}
