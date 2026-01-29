/*
import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import SideBar from "./components/SideBar";
import Dashboard from "./components/Dashboard";
import Profile from "./Pages/Profile";
import Assignment from "./Pages/Assignment";
import Report from "./Pages/Report";
import Stats from "./Pages/Stats";
import Messages from "./Pages/Messages";
import Help from "./Pages/Help";
import Logout from "./Pages/Logout";
import Courses from "./Pages/Courses";
import Institute from "./Pages/Institute";
import Certificate from "./Pages/Certificate";
import CreateCertificate from "./Pages/CreateCertificate";

function App() {
  const location = useLocation();
  const hideSidebar = location.pathname === "/login";

  return (
    <div style={{ display: "flex" }}>
      {!hideSidebar && <SideBar />}
      <div style={{ flex: 1, padding: "20px" }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/assignment" element={<Assignment />} />
          <Route path="/report" element={<Report />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/help" element={<Help />} />
          <Route path="/logout" element={<Logout />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/login" element={<Institute />} />
        </Routes>
      </div>
    </div>
  );
}

export default App; */
/*
import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import SideBar from "./components/SideBar";
import Dashboard from "./components/Dashboard";
import Profile from "./Pages/Profile";
import Assignment from "./Pages/Assignment";
import Report from "./Pages/Report";
import Stats from "./Pages/Stats";
import Messages from "./Pages/Messages";
import Help from "./Pages/Help";
import Logout from "./Pages/Logout";
import Courses from "./Pages/Courses";
import Institute from "./Pages/Institute";

function App() {
  const location = useLocation();
  const hideSidebar = location.pathname === "/login";

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      
      {!hideSidebar && (
        <aside className="w-64 bg-blue-700 text-white fixed h-screen shadow-lg">
          <SideBar />
        </aside>
      )}

     
      <main
        className={`flex-1 overflow-y-auto transition-all duration-300 ${
          hideSidebar ? "ml-0" : "ml-64"
        } p-6`}
      >
        <div className="max-w-7xl mx-auto animate-fadeIn">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/assignment" element={<Assignment />} />
            <Route path="/report" element={<Report />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/help" element={<Help />} />
            <Route path="/logout" element={<Logout />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/login" element={<Institute />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default App; */

import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import SideBar from "./components/SideBar";
import Dashboard from "./components/Dashboard";
import Profile from "./Pages/Profile";
import Assignment from "./Pages/Assignment";
import Report from "./Pages/Report";
import Stats from "./Pages/Stats";
import Messages from "./Pages/Messages";
import Help from "./Pages/Help";
import Logout from "./Pages/Logout";
import Courses from "./Pages/Courses";
import Institute from "./Pages/Institute";
import Certificate from "./Pages/Certificate";
import CreateCertificate from "./Pages/CreateCertificate";
import "./App.css";

function App() {
  const location = useLocation();

  // ✅ Sidebar hidden on Institute (login) page
  const hideSidebar = location.pathname === "/institute";

  return (
    <div className="app-container">
      {!hideSidebar && <SideBar />}
      <div className="app-main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/assignment" element={<Assignment />} />
          <Route path="/report" element={<Report />} />
          <Route path="/stats" element={<Stats />} />
            <Route path="/certificate" element={<Certificate />} />
            <Route path="/create-certificate" element={<CreateCertificate />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/help" element={<Help />} />
          <Route path="/logout" element={<Logout />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/institute" element={<Institute />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
