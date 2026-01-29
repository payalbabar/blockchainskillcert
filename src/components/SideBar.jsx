/*
import React from "react";
import { Link } from "react-router-dom";
import "../style/SideBar.css";

function SideBar() {
  return (
    <aside className="sidebar-panel">
      <div className="logo">
        <div className="logo-img">JL</div>
      </div>

      <div className="profile-area">
        <div className="profile-meta">
          <div className="profile-name">Haleema Sultan</div>
          <div className="profile-role">Student</div>
        </div>
      </div>

      <div className="learning-badge">Learning</div>

      <nav className="nav-list">
        <ul>
          <li><Link to="/" className="nav-link active">🏠 Dashboard</Link></li>
          <li><Link to="/assignment" className="nav-link">🗂️ Assignment</Link></li>
          <li><Link to="/courses" className="nav-link">📚 Courses</Link></li>
          <li><Link to="/messages" className="nav-link">✉️ Messages</Link></li>
          <li><Link to="/help" className="nav-link">❓ Help/Report</Link></li>
          <li><Link to="/logout" className="nav-link">⎋ Logout</Link></li>
        </ul>
      </nav>

      <div className="sidebar-cta">
        <div className="upgrade-box">
          <div className="upgrade-text">Upgrade to PRO for more resources</div>
          <button className="upgrade-btn">Upgrade</button>
        </div>
      </div>
    </aside>
  );
}

export default SideBar; */
/*
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "../style/SideBar.css";

function SideBar() {
  const [isOpen, setIsOpen] = useState(true);
  const location = useLocation(); // For dynamic active state

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      
      <div 
        className={`sidebar-overlay ${isOpen ? 'show' : ''}`} 
        onClick={toggleSidebar}
      />

      <aside className={`sidebar-panel ${isOpen ? 'open' : 'closed'}`}>
       
        <button className="toggle-btn" onClick={toggleSidebar}>
          {isOpen ? '✕' : '☰'}
        </button>

       
        <div className="learning-badge">Learning</div>

        
        <nav className="nav-list">
          <ul>
            <li>
              <Link 
                to="/" 
                className={`nav-link ${isActive('/') ? 'active' : ''}`}
              >
                <span className="nav-icon">🏠</span>
                <span className="nav-text">Dashboard</span>
              </Link>
            </li>
            <li>
              <Link 
                to="/assignment" 
                className={`nav-link ${isActive('/assignment') ? 'active' : ''}`}
              >
                <span className="nav-icon">🗂️</span>
                <span className="nav-text">Assignment</span>
              </Link>
            </li>
            <li>
              <Link 
                to="/courses" 
                className={`nav-link ${isActive('/courses') ? 'active' : ''}`}
              >
                <span className="nav-icon">📚</span>
                <span className="nav-text">Courses</span>
              </Link>
            </li>
            <li>
              <Link 
                to="/messages" 
                className={`nav-link ${isActive('/messages') ? 'active' : ''}`}
              >
                <span className="nav-icon">✉️</span>
                <span className="nav-text">Messages</span>
              </Link>
            </li>
            <li>
              <Link 
                to="/help" 
                className={`nav-link ${isActive('/help') ? 'active' : ''}`}
              >
                <span className="nav-icon">❓</span>
                <span className="nav-text">Help/Report</span>
              </Link>
            </li>
            <li>
              <Link 
                to="/logout" 
                className={`nav-link ${isActive('/logout') ? 'active' : ''}`}
              >
                <span className="nav-icon">⎋</span>
                <span className="nav-text">Logout</span>
              </Link>
            </li>
          </ul>
        </nav>

        
        <div className="sidebar-cta">
          <div className="upgrade-box">
            <div className="upgrade-text">Upgrade to PRO for more resources</div>
            <button className="upgrade-btn">Upgrade</button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default SideBar; */

import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "../style/SideBar.css";

function SideBar() {
  const [isOpen, setIsOpen] = useState(true);
  const location = useLocation();

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/', icon: '🏠', label: 'Dashboard' },
    { path: '/assignment', icon: '📝', label: 'Assignment' },
    { path: '/courses', icon: '📚', label: 'Courses' },
    { path: '/messages', icon: '💬', label: 'Messages' },
    { path: '/help', icon: '❓', label: 'Help/Report' },
    { path: '/logout', icon: '🚪', label: 'Logout' }
  ];

  return (
    <>
      {/* Overlay */}
      <div 
        className={`sidebar-overlay ${isOpen ? 'show' : ''}`}
        onClick={toggleSidebar}
      />

      <aside className={`sidebar-panel ${isOpen ? 'open' : 'closed'}`}>
        {/* Toggle Button */}
        <button className="toggle-btn" onClick={toggleSidebar}>
          {isOpen ? '←' : '→'}
        </button>

        {/* Header with SkillCert Branding */}
        <div className="sidebar-header">
          <div className="brand-container">
            <div className="brand-logo">
              <span className="logo-text">S</span>
            </div>
            {isOpen && (
              <div className="brand-info">
                <h1 className="brand-title">SkillCert</h1>
                <p className="brand-subtitle">Learning Platform</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="nav-list">
          <ul>
            {navItems.map((item) => (
              <li key={item.path}>
                <Link 
                  to={item.path}
                  className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {isOpen && <span className="nav-text">{item.label}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Upgrade CTA */}
      </aside>
    </>
  );
}

export default SideBar;