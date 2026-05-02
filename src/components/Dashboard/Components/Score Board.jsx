import React, { useEffect, useState } from "react";
import supabase from "../../../supabaseClient";
import Loader from "../../loader/Loader";

export default function ScoreBoard() {
  const [selected, setSelected] = useState(null);
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);

  // 🔥 STATUS LOGIC (AUTO BASED ON created_at)
  const getDynamicStatus = (created_at) => {
    if (!created_at) return "active";

    const createdDate = new Date(created_at);
    const today = new Date();

    const diffDays = Math.floor(
      (today - createdDate) / (1000 * 60 * 60 * 24)
    );

    if (diffDays >= 30) return "expired";
    if (diffDays >= 25) return "expiring";
    return "active";
  };

  // 🔥 FETCH FROM SCHOOL TABLE
  const fetchSchools = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("schools")
      .select("*");

    if (!error) {
      const updated = (data || []).map((s) => ({
        ...s,
        status: getDynamicStatus(s.created_at),
      }));

      setSchools(updated);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchSchools();
  }, []);

  // 🔥 REALTIME
  useEffect(() => {
    const channel = supabase
      .channel("school-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "schools",
        },
        () => {
          fetchSchools();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // 📊 STATS
  const stats = [
    {
      title: "Total Schools",
      value: schools.length,
      icon: "🏫",
      type: "total",
      color: "from-blue-500 to-cyan-500",
      bgColor: "bg-blue-500/10",
      borderColor: "border-blue-500/20",
    },
    {
      title: "Active",
      value: schools.filter(s => s.status === "active").length,
      icon: "🟢",
      type: "active",
      color: "from-green-500 to-emerald-500",
      bgColor: "bg-green-500/10",
      borderColor: "border-green-500/20",
    },
    {
      title: "Expired",
      value: schools.filter(s => s.status === "expired").length,
      icon: "🔴",
      type: "expired",
      color: "from-red-500 to-pink-500",
      bgColor: "bg-red-500/10",
      borderColor: "border-red-500/20",
    },
    {
      title: "Expiring",
      value: schools.filter(s => s.status === "expiring").length,
      icon: "⏳",
      type: "expiring",
      color: "from-yellow-500 to-orange-500",
      bgColor: "bg-yellow-500/10",
      borderColor: "border-yellow-500/20",
    },
  ];

  const getDetails = (type) => {
    if (type === "total") return schools;
    return schools.filter(s => s.status === type);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case "active": return "from-green-500 to-emerald-500";
      case "expired": return "from-red-500 to-pink-500";
      case "expiring": return "from-yellow-500 to-orange-500";
      default: return "from-gray-500 to-gray-600";
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case "active": return "✅";
      case "expired": return "❌";
      case "expiring": return "⚠️";
      default: return "📌";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 p-6">
      
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              School Dashboard
            </h1>
            <p className="text-gray-400 text-sm">
              Real-time overview of all schools and their subscription status
            </p>
          </div>
          
          {/* Refresh Button */}
          <button
            onClick={fetchSchools}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-300 transition-all duration-200 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((item, i) => (
          <div
            key={i}
            onClick={() => setSelected(item)}
            onMouseEnter={() => setHoveredCard(item.title)}
            onMouseLeave={() => setHoveredCard(null)}
            className={`
              relative cursor-pointer overflow-hidden
              bg-gradient-to-br from-gray-800/50 to-gray-900/50
              border ${item.borderColor}
              rounded-2xl p-6 shadow-xl
              transition-all duration-300
              hover:scale-105 hover:shadow-2xl
              group
            `}
          >
            {/* Animated Gradient Background */}
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 bg-gradient-to-r ${item.color}`} />
            
            {/* Glow Effect on Hover */}
            <div className={`absolute -inset-1 opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-300 bg-gradient-to-r ${item.color}`} />
            
            <div className="relative z-10">
              {/* Icon and Value Row */}
              <div className="flex items-center justify-between mb-3">
                <div className={`text-4xl transform transition-transform duration-300 group-hover:scale-110`}>
                  {item.icon}
                </div>
                <div className={`text-right ${hoveredCard === item.title ? 'animate-pulse' : ''}`}>
                  <div className="text-4xl font-bold text-white">
                    {item.value}
                  </div>
                </div>
              </div>
              
              {/* Title */}
              <div className="flex items-center justify-between mt-2">
                <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider">
                  {item.title}
                </h3>
                
                {/* Arrow Indicator */}
                <div className="opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-200">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-4 h-1 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-gradient-to-r ${item.color} transition-all duration-500`}
                  style={{ width: `${(item.value / schools.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity Section (Optional) */}
      {schools.length > 0 && (
        <div className="bg-gray-800/30 rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              Recent Schools
            </h3>
            <span className="text-xs text-gray-500">Last 5 added</span>
          </div>
          
          <div className="space-y-2">
            {schools.slice(0, 5).map((school, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-800/40 rounded-lg hover:bg-gray-800/60 transition-all duration-200">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${getStatusColor(school.status)}`} />
                  <span className="text-gray-300 text-sm">{school.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    school.status === "active"
                      ? "bg-green-500/20 text-green-400"
                      : school.status === "expired"
                      ? "bg-red-500/20 text-red-400"
                      : "bg-yellow-500/20 text-yellow-400"
                  }`}>
                    {getStatusIcon(school.status)} {school.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Premium Popup Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md animate-in fade-in duration-300" />
          
          {/* Modal */}
          <div
            className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden shadow-2xl animate-in zoom-in-95 slide-in-from-bottom-10 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className={`relative bg-gradient-to-r ${selected.color} px-6 py-4`}>
              <button
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all duration-200 hover:rotate-90"
              >
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="flex items-center gap-3">
                <div className="text-4xl">{selected.icon}</div>
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    {selected.title}
                  </h2>
                  <p className="text-white/80 text-sm mt-1">
                    Total: {selected.value} schools
                  </p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar">
                {getDetails(selected.type).length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-6xl mb-3">📭</div>
                    <p className="text-gray-400">No schools found</p>
                  </div>
                ) : (
                  getDetails(selected.type).map((school, i) => (
                    <div
                      key={i}
                      className="group bg-gray-800/30 hover:bg-gray-800/50 rounded-xl p-4 transition-all duration-200 border border-gray-700/50 hover:border-gray-600"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${getStatusColor(school.status)}`} />
                            <h3 className="text-white font-medium">
                              {school.name}
                            </h3>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 mt-2">
                            <div className="flex items-center gap-1">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                              </svg>
                              {school.serial || "N/A"}
                            </div>
                            {school.phone && (
                              <div className="flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                                {school.phone}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Status Badge */}
                        <div className={`px-3 py-1.5 rounded-lg bg-gradient-to-r ${getStatusColor(school.status)}/20`}>
                          <div className="flex items-center gap-1">
                            <span className="text-sm">{getStatusIcon(school.status)}</span>
                            <span className={`text-xs font-semibold ${
                              school.status === "active"
                                ? "text-green-400"
                                : school.status === "expired"
                                ? "text-red-400"
                                : "text-yellow-400"
                            }`}>
                              {school.status.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-700/50 bg-gray-900/50">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Last updated: {new Date().toLocaleDateString()}</span>
                <span>Real-time data from database</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Scrollbar Styles */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(16, 185, 129, 0.4);
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(16, 185, 129, 0.7);
        }
        
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes zoom-in-95 {
          from { 
            opacity: 0;
            transform: scale(0.95);
          }
          to { 
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes slide-in-from-bottom-10 {
          from {
            transform: translateY(10px);
          }
          to {
            transform: translateY(0);
          }
        }
        
        .animate-in {
          animation-duration: 0.3s;
          animation-fill-mode: both;
        }
        
        .fade-in {
          animation-name: fade-in;
        }
        
        .zoom-in-95 {
          animation-name: zoom-in-95;
        }
        
        .slide-in-from-bottom-10 {
          animation-name: slide-in-from-bottom-10;
        }
      `}</style>
    </div>
  );
}