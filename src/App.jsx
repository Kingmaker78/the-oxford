import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import  supabase  from "./supabaseClient";

import Sidebar from "./components/Navbar/Navbar";
import LoginPage from "./LoginPage";
import Dashboard from "./components/Dashboard/Dashboard";
import Team from "./components/Team/team";
// import Projects from "./components/Projects/Projects";
import Calendar from "./components/Calendar/Calendar";

function Layout() {
  return (
    <div className="flex">
      <Sidebar />

      <div className="flex-1 ml-20 p-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/team" element={<Team />} />
          {/* <Route path="/projects" element={<Projects />} /> */}
          <Route path="/calendar" element={<Calendar />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {

  const [session, setSession] = useState(null);

  useEffect(() => {
    // ✅ check session on load
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    // ✅ listen changes
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <BrowserRouter>
      <Routes>

        {/* LOGIN */}
        <Route
          path="/login"
          element={
            session ? <Navigate to="/" /> : <LoginPage onLogin={() => {}} />
          }
        />

        {/* PROTECTED ROUTES */}
        <Route
          path="/*"
          element={
            session ? <Layout /> : <Navigate to="/login" />
          }
        />

      </Routes>
    </BrowserRouter>
  );
}