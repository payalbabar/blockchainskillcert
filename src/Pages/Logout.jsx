/*
import React, { useState, useEffect } from "react";
import { FiLogOut } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import "../style/Logout.css";
import { supabase } from "../supabaseClient";

function Logout() {
  const navigate = useNavigate();
  const [loggedOut, setLoggedOut] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    setLoggedOut(true);
  };

  useEffect(() => {
    if (loggedOut) {
      const timer = setTimeout(() => {
        navigate("/login");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [loggedOut, navigate]);

  return (
    <div className="logout-container">
      <div className="logout-box">
        <FiLogOut className="logout-icon" size={48} />
        {loggedOut ? (
          <h2>You have been logged out. Redirecting to login...</h2>
        ) : (
          <>
            <h1>Are you sure you want to logout?</h1>
            <button className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default Logout; */

import React, { useState, useEffect } from "react";
import { FiLogOut } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import "../style/Logout.css";
import { supabase } from "../supabaseClient";

function Logout() {
  const navigate = useNavigate();
  const [loggedOut, setLoggedOut] = useState(false);

  const handleLogout = async () => {
    // Clear local/session storage
    localStorage.clear();
    sessionStorage.clear();

    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Supabase signOut failed:", error);
      }
    } catch (err) {
      console.error("Supabase signOut failed:", err);
    }

    setLoggedOut(true);
  };

  useEffect(() => {
    if (loggedOut) {
      const timer = setTimeout(() => {
        navigate("/institute"); // redirect to Institute (login) page
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [loggedOut, navigate]);

  return (
    <div className="logout-container">
      <div className="logout-box">
        <FiLogOut className="logout-icon" size={60} />
        {loggedOut ? (
          <h2>You have been logged out. Redirecting...</h2>
        ) : (
          <>
            <h1>Are you sure you want to logout?</h1>
            <button className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default Logout;

