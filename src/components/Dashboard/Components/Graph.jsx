import React, { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Area,
  Legend,
} from "recharts";

import supabase from "../../../supabaseClient";
import Loader from "../../loader/Loader";

export default function Graph() {
  const [view, setView] = useState("day");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ total: 0, growth: 0, peak: 0 });
  const [animated, setAnimated] = useState(false);

  // 🔥 FETCH FROM SUPABASE
  const fetchData = async () => {
    setLoading(true);

    const { data: schools, error } = await supabase
      .from("schools")
      .select("*");

    if (error) {
      console.log("❌ Error:", error.message);
      setLoading(false);
      return;
    }

    const grouped = groupData(schools || [], view);
    calculateStats(grouped);
    
    setData(grouped);
    setLoading(false);
    
    // Trigger animation
    setAnimated(false);
    setTimeout(() => setAnimated(true), 100);
  };

  // 🔥 GROUP DATA BY TIME
  const groupData = (schools, type) => {
    const map = {};

    schools.forEach((s) => {
      const date = new Date(s.created_at);
      let key = "";

      if (type === "day") {
        key = date.toLocaleDateString("en-US", { weekday: "short" });
      } else if (type === "month") {
        key = date.toLocaleDateString("en-US", { month: "short" });
      } else if (type === "year") {
        key = date.getFullYear().toString();
      }

      if (!map[key]) {
        map[key] = { label: key, value: 0, schools: [] };
      }

      map[key].value += 1;
      map[key].schools.push(s);
    });

    // Sort by order
    const sorted = Object.values(map);
    if (type === "day") {
      const dayOrder = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      sorted.sort((a, b) => dayOrder.indexOf(a.label) - dayOrder.indexOf(b.label));
    } else if (type === "month") {
      const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      sorted.sort((a, b) => monthOrder.indexOf(a.label) - monthOrder.indexOf(b.label));
    } else {
      sorted.sort((a, b) => parseInt(a.label) - parseInt(b.label));
    }

    return sorted;
  };

  // Calculate statistics
  const calculateStats = (graphData) => {
    const total = graphData.reduce((sum, item) => sum + item.value, 0);
    const peak = Math.max(...graphData.map(item => item.value));
    const growth = graphData.length > 1 
      ? ((graphData[graphData.length - 1]?.value - graphData[0]?.value) / graphData[0]?.value * 100).toFixed(1)
      : 0;
    
    setStats({ total, growth, peak });
  };

  useEffect(() => {
    fetchData();
  }, [view]);

  // 🔥 REALTIME UPDATE
  useEffect(() => {
    const channel = supabase
      .channel("schools-graph")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "schools" },
        () => {
          fetchData();
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [view]);

  const getGradientColor = () => {
    switch(view) {
      case "day": return "from-blue-500 to-cyan-500";
      case "month": return "from-emerald-500 to-teal-500";
      case "year": return "from-purple-500 to-pink-500";
      default: return "from-emerald-500 to-teal-500";
    }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-3 shadow-2xl">
          <p className="text-white font-semibold text-sm mb-2">{label}</p>
          <div className="space-y-1">
            <p className="text-emerald-400 text-xs flex items-center gap-2">
              <span className="inline-block w-2 h-2 bg-emerald-500 rounded-full"></span>
              Schools Added: <span className="font-bold text-white">{payload[0].value}</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 rounded-2xl border border-gray-700/50 shadow-2xl overflow-hidden">
      
      {/* LOADER */}
      {loading && <Loader />}

      {/* Animated Top Border */}
      <div className={`h-1 bg-gradient-to-r ${getGradientColor()} animate-pulse`} />

      <div className="p-6">
        {/* HEADER SECTION */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${getGradientColor()} flex items-center justify-center`}>
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-white">
                Schools Growth Analytics
              </h2>
            </div>
            <p className="text-gray-400 text-sm">
              Real-time tracking of new school registrations
            </p>
          </div>

          {/* Stats Cards */}
          <div className="flex gap-3">
            <div className="bg-gray-800/50 rounded-xl px-4 py-2 border border-gray-700/50">
              <p className="text-gray-400 text-[10px] uppercase tracking-wider">Total Schools</p>
              <p className="text-white text-xl font-bold">{stats.total}</p>
            </div>
            <div className="bg-gray-800/50 rounded-xl px-4 py-2 border border-gray-700/50">
              <p className="text-gray-400 text-[10px] uppercase tracking-wider">Growth Rate</p>
              <p className={`text-xl font-bold ${stats.growth >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {stats.growth > 0 ? '+' : ''}{stats.growth}%
              </p>
            </div>
            <div className="bg-gray-800/50 rounded-xl px-4 py-2 border border-gray-700/50">
              <p className="text-gray-400 text-[10px] uppercase tracking-wider">Peak Period</p>
              <p className="text-white text-xl font-bold">{stats.peak}</p>
            </div>
          </div>
        </div>

        {/* Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-4 border-b border-gray-700/50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full animate-pulse" />
            <span className="text-xs text-gray-400">Real-time data from Supabase</span>
          </div>

          {/* Time Range Selector */}
          <div className="flex gap-2">
            {[
              { value: "day", label: "Day", icon: "" },
              { value: "month", label: "Month", icon: "" },
              { value: "year", label: "Year", icon: "" }
            ].map((period) => (
              <button
                key={period.value}
                onClick={() => setView(period.value)}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  flex items-center gap-2
                  ${view === period.value 
                    ? `bg-gradient-to-r ${getGradientColor()} text-white shadow-lg transform scale-105` 
                    : "bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white"
                  }
                `}
              >
                <span>{period.icon}</span>
                <span>{period.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* CHART CONTAINER */}
        <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/50">
          <div className="h-[400px]">
            {data.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data}
                  margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
                >
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>

                  <CartesianGrid 
                    stroke="#374151" 
                    strokeDasharray="5 5" 
                    vertical={false}
                  />
                  
                  <XAxis
                    dataKey="label"
                    stroke="#9ca3af"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#9ca3af', fontSize: 11 }}
                    dy={10}
                  />
                  
                  <YAxis
                    stroke="#9ca3af"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#9ca3af', fontSize: 11 }}
                    dx={-5}
                    allowDecimals={false}
                  />
                  
                  <Tooltip content={<CustomTooltip />} />
                  
                  <Legend
                    wrapperStyle={{
                      paddingTop: '20px',
                    }}
                    iconType="circle"
                    formatter={(value) => (
                      <span className="text-gray-400 text-xs">Schools Added</span>
                    )}
                  />

                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="none"
                    fill="url(#colorValue)"
                    animationDuration={1000}
                    animationBegin={0}
                    isAnimationActive={animated}
                  />

                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{
                      r: 4,
                      fill: "#10b981",
                      strokeWidth: 2,
                      stroke: "#ffffff",
                    }}
                    activeDot={{
                      r: 8,
                      fill: "#10b981",
                      strokeWidth: 3,
                      stroke: "#ffffff",
                    }}
                    animationDuration={1500}
                    animationBegin={200}
                    isAnimationActive={animated}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="text-6xl mb-4"></div>
                  <p className="text-gray-400">No data available</p>
                  <p className="text-gray-500 text-sm mt-1">Schools will appear here once added</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Insights */}
        {data.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-700/50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${getGradientColor()} bg-opacity-20 flex items-center justify-center`}>
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <div>
                  <p className="text-gray-400 text-xs">Best Performing {view === 'day' ? 'Day' : view === 'month' ? 'Month' : 'Year'}</p>
                  <p className="text-white text-sm font-semibold">
                    {data.reduce((max, item) => item.value > max.value ? item : max, data[0])?.label} 
                    <span className="text-emerald-400 ml-1">
                      ({data.reduce((max, item) => item.value > max.value ? item : max, data[0])?.value})
                    </span>
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-gray-400 text-xs">Average per {view}</p>
                  <p className="text-white text-sm font-semibold">
                    {(stats.total / data.length).toFixed(1)} schools
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-gray-400 text-xs">Last {view === 'day' ? 'Week' : view === 'month' ? 'Month' : 'Year'}</p>
                  <p className="text-white text-sm font-semibold">
                    {data[data.length - 1]?.value || 0} new schools
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .chart-container {
          animation: slideIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}